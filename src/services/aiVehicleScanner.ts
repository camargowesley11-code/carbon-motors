export interface DetectedVehicle {
  brand: string;
  model: string;
  year_model: string;
  km: number;
  transmission: string;
  fuel: string;
  price: number;
  promo_price?: number;
  badge?: string;
  description: string;
  box?: [number, number, number, number];
  croppedImageUrl?: string;
}

const MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-3-flash-preview'
];

async function createLightCopy(dataUrl: string, maxDim = 640): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.src = dataUrl;
  });
}

export async function cropVehicleHD(
  hiResUrl: string,
  box?: [number, number, number, number]
): Promise<string> {
  if (!box || box.length !== 4) return hiResUrl;
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const [ymin, xmin, ymax, xmax] = box;
      const padX = 0.01;
      const padY = 0.02;

      const x1 = Math.max(0, ((xmin / 1000) - padX) * img.width);
      const y1 = Math.max(0, ((ymin / 1000) - padY) * img.height);
      const x2 = Math.min(img.width, ((xmax / 1000) + padX) * img.width);
      const y2 = Math.min(img.height, ((ymax / 1000) + padY) * img.height);

      const w = Math.max(50, x2 - x1);
      const h = Math.max(50, y2 - y1);

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w);
      canvas.height = Math.round(h);
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(hiResUrl);

      ctx.drawImage(img, x1, y1, w, h, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.98));
    };
    img.src = hiResUrl;
  });
}

export async function analyzeVehicleImage(
  hiResUrl: string,
  apiKey: string
): Promise<DetectedVehicle[]> {
  const lightCopy = await createLightCopy(hiResUrl, 640);
  const base64Data = lightCopy.split(',')[1];

  const prompt = `Analise esta imagem de anúncio automotivo (pode conter 1 veículo ou um feirão/encarte com vários veículos).
Extraia TODOS os veículos visíveis e retorne ESTRITAMENTE um JSON válido no formato:
{
  "items": [
    {
      "brand": "Marca (ex: Toyota, Honda, VW, Chevrolet, Fiat, Jeep)",
      "model": "Modelo e versão completa (ex: Corolla XEi 2.0 Flex)",
      "year_model": "Ano/Modelo (ex: 2022/2023)",
      "km": 42000,
      "transmission": "Automático",
      "fuel": "Flex",
      "price": 124900,
      "promo_price": 0,
      "badge": "Destaque curto se houver (ex: Único Dono, Zero KM, Oferta)",
      "description": "Resumo atrativo dos opcionais visíveis ou do modelo em 1 frase curta",
      "box": [ymin, xmin, ymax, xmax]
    }
  ]
}
Regras:
- "box" deve enquadrar apenas a fotografia do carro (coordenadas normalizadas de 0 a 1000), sem cortar para-choques ou rodas.
- Se KM não estiver explícito, estime 0 para novo ou valor realista conforme o ano.
- "price" deve ser número puro em reais (ex: 89900).`;

  let lastError = '';

  for (const modelName of MODELS) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 45000);

      const url = 'https://googleapis.com' + modelName + ':generateContent?key=' + apiKey;

      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: 'image/jpeg', data: base64Data } }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json'
          }
        })
      });

      clearTimeout(timeout);

      if (!res.ok) {
        lastError = `Erro ${res.status} no modelo ${modelName}`;
        continue;
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const parsed = JSON.parse(rawText);
      const items: DetectedVehicle[] = Array.isArray(parsed.items) ? parsed.items : [];

      for (const item of items) {
        item.croppedImageUrl = await cropVehicleHD(hiResUrl, item.box);
      }

      return items;
    } catch (err: any) {
      lastError = err?.message || `Falha em ${modelName}`;
    }
  }

  throw new Error(lastError || 'Não foi possível processar a imagem com a IA.');
}
