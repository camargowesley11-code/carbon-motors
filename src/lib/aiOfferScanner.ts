// Motor Universal de Leitura de Ofertas/Encartes em Lote + Recorte HD
// Modelos ativos: gemini-3.5-flash-lite (principal) + fallbacks automaticos

export interface ScannedOffer {
  name: string;
  description: string;
  price: string;
  promo: string;
  image: string;
  extra?: Record<string, any>;
}

export async function scanOffersFromImage(params: {
  file: File;
  apiKey: string;
  nichePrompt?: string;
}): Promise<ScannedOffer[]> {
  const { file, apiKey, nichePrompt } = params;
  const key = apiKey.trim();
  if (!key) throw new Error("Chave Gemini AI nao informada.");

  // 1. Guarda imagem original em HD (hiResUrl) e cria copia leve (640px) para envio rapido
  let hiResUrl = "";
  const lightDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      hiResUrl = String(reader.result);
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const max = 640;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = hiResUrl;
    };
    reader.readAsDataURL(file);
  });

  const base64 = lightDataUrl.split(",")[1] || "";
  const defaultPrompt =
    "Analise esta imagem de encarte, cardapio ou catalogo. Extraia TODOS os itens distintos visiveis (se houver apenas 1, retorne lista com 1 item; se houver varios, retorne todos). Retorne APENAS um JSON puro no formato: {\"items\": [{\"name\": \"Nome completo\", \"description\": \"Descricao curta\", \"price\": \"00,00\", \"promo\": \"00,00 ou vazio\", \"box\": [ymin, xmin, ymax, xmax]}]}. O campo box (0 a 1000) deve conter apenas a foto/embalagem do item, excluindo textos de preco.";

  const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
  const host = "https://googleapis.com";
  let data: any = null;
  let lastError = "Falha ao consultar IA.";

  for (const model of models) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch(
        `https://${host}/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            generationConfig: { responseMimeType: "application/json" },
            contents: [
              {
                parts: [
                  { text: nichePrompt || defaultPrompt },
                  { inline_data: { mime_type: "image/jpeg", data: base64 } },
                ],
              },
            ],
          }),
        }
      );
      clearTimeout(timeout);
      const json = await res.json();
      if (res.ok && json?.candidates?.[0]?.content?.parts?.[0]?.text) {
        data = json;
        break;
      }
      lastError = json?.error?.message || lastError;
    } catch (e: any) {
      clearTimeout(timeout);
      lastError = e?.name === "AbortError" ? "Tempo esgotado" : e?.message || lastError;
    }
  }

  if (!data) throw new Error(lastError);

  const rawText = String(data.candidates[0].content.parts[0].text || "");
  const jsonStart = rawText.indexOf("{");
  const jsonEnd = rawText.lastIndexOf("}");
  const sliceStr = rawText.slice(jsonStart, jsonEnd + 1);

  let items: any[] = [];
  try {
    const parsed = JSON.parse(sliceStr);
    items = Array.isArray(parsed?.items) ? parsed.items : [parsed];
  } catch {
    items = JSON.parse("[" + sliceStr.replace(/\}\s*\{/g, "},{") + "]");
  }

  // 2. Recorta cada item diretamente da foto original em Alta Definicao (hiResUrl)
  const cropBoxHD = async (box: any): Promise<string> => {
    const src = hiResUrl || lightDataUrl;
    if (!Array.isArray(box) || box.length !== 4) return src;
    const [ymin, xmin, ymax, xmax] = box.map(Number);
    if (ymax <= ymin + 30 || xmax <= xmin + 30) return src;

    return await new Promise<string>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const padY = (ymax - ymin) * 0.02;
        const sx = Math.max(0, (xmin / 1000) * img.width);
        const sy = Math.max(0, ((ymin - padY) / 1000) * img.height);
        const sw = Math.min(img.width - sx, ((xmax - xmin) / 1000) * img.width);
        const sh = Math.min(img.height - sy, ((ymax - ymin + padY * 2) / 1000) * img.height);
        const c = document.createElement("canvas");
        c.width = sw;
        c.height = sh;
        c.getContext("2d")?.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
        resolve(c.toDataURL("image/jpeg", 0.98));
      };
      img.src = src;
    });
  };

  const results: ScannedOffer[] = [];
  for (const it of items) {
    if (!it?.name) continue;
    results.push({
      name: String(it.name).trim(),
      description: String(it.description || "").trim(),
      price: String(it.price || "0,00").replace(".", ","),
      promo: it.promo ? String(it.promo).replace(".", ",") : "",
      image: await cropBoxHD(it.box),
      extra: it,
    });
  }
  return results;
}
