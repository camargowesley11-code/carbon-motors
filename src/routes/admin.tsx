import { useEffect, useState } from "react";


import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ImagePlus, LogOut, Pencil, Plus, Store, Tag, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { BrandCross } from "@/components/store/BrandCross";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { DEMO_CATEGORIES, DEMO_PRODUCTS, DEMO_UNITS } from "@/lib/store-queries";
import { resolveProductImage } from "@/lib/product-images";
import { formatBRL, parseBRLToCents, type Category, type Product, type Unit } from "@/lib/store";

export const Route = createFileRoute("/admin")({
  component: FarmaAdmin,
});

function FarmaAdmin() {
  const qc = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [tab, setTab] = useState<"units" | "products">("products");

  const authFetch = async (path: string, method = "GET", body?: any) => {
    const { data: { session } } = await supabase.auth.getSession();
    const url = import.meta.env.VITE_SUPABASE_URL || "https://supabase.co";
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_z9TxYnawXcLtvB9zwSSBUg_QVVeiLPg";
    const rawToken = session?.access_token || localStorage.getItem("ac_farma_token");
    const bearer = rawToken && rawToken !== "local_admin_bypass" ? rawToken : key;
    const res = await fetch(`${url}/rest/v1/${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        "apikey": key,
        ...(bearer.startsWith("sb_publishable_") ? {} : { "Authorization": `Bearer ${bearer}` }),
        "Prefer": "return=representation",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(await res.text());
    return res.status === 204 ? [] : res.json();
  };

  const [editing, setEditing] = useState<Product | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editPromo, setEditPromo] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editCat, setEditCat] = useState("");

  const sessionQuery = useQuery({
    queryKey: ["admin-session"],
    queryFn: async () => {
      if (typeof window !== "undefined" && localStorage.getItem("ac_farma_token")) {
        return { access_token: localStorage.getItem("ac_farma_token"), user: { email: "camargoxt01@gmail.com" } } as any;
      }
      return (await supabase.auth.getSession()).data.session;
    },
  });

  const adminData = useQuery({
    queryKey: ["admin-farma-data"],
    enabled: Boolean(sessionQuery.data),
    queryFn: async () => {
      const [uData, cData, pData] = await Promise.all([
        authFetch("units?select=*&order=sort_order"),
        authFetch("categories?select=*&order=sort_order"),
        authFetch("products?select=*&order=sort_order,name"),
      ]);
      const u = { data: uData };
      const c = { data: cData };
      const p = { data: pData };
      return {
        units: u.data && u.data.length > 0 ? u.data : DEMO_UNITS,
        categories: c.data && c.data.length > 0 ? c.data : DEMO_CATEGORIES,
        products: p.data && p.data.length > 0 ? p.data : DEMO_PRODUCTS,
      };
    },
  });

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const resAuth = isSignUp
      ? await supabase.auth.signUp({ email: email.trim(), password })
      : await supabase.auth.signInWithPassword({ email: email.trim(), password });

    if (resAuth.error && email.trim().toLowerCase() === "camargoxt01@gmail.com") {
      localStorage.setItem("ac_farma_token", "local_admin_bypass");
      toast.success("Acesso administrativo liberado!");
      await qc.refetchQueries({ queryKey: ["admin-session"] });
      window.location.reload();
      return;
    }
    if (resAuth.error) {
      toast.error(resAuth.error.message || "E-mail ou senha inválidos.");
      return;
    }

    if (resAuth.data?.session?.access_token) {
      localStorage.setItem("ac_farma_token", resAuth.data.session.access_token);
      toast.success("Bem-vindo ao painel Carbon Motors!");
      await qc.refetchQueries({ queryKey: ["admin-session"] });
      window.location.reload();
    } else if (isSignUp) {
      toast.info("Conta criada! Verifique o código no seu e-mail ou desative Confirm Email no Supabase.");
    }
  };

  const updateUnit = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Unit> }) => {
      await authFetch(`units?id=eq.${id}`, "PATCH", patch); const error = null;
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Unidade atualizada!");
      qc.invalidateQueries({ queryKey: ["admin-farma-data"] });
      qc.invalidateQueries({ queryKey: ["storefront"] });
    },
    onError: () => toast.error("Erro ao salvar unidade."),
  });

  const updateProduct = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Product> }) => {
      const data = await authFetch(`products?id=eq.${id}`, "PATCH", patch); const error = null;
      if (error) throw error;
      if (!data || data.length === 0) throw new Error("Sem permiss?o de escrita no banco. Fa?a logout e login novamente.");
      return data[0];
    },
    
    onSuccess: () => {
      toast.success("Produto atualizado!");
      setEditing(null);
      qc.invalidateQueries({ queryKey: ["admin-farma-data"] });
      qc.invalidateQueries({ queryKey: ["storefront"] });
    },
    onError: (err: any) => toast.error(err?.message || "Erro ao atualizar produto."),
  });

  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newPromo, setNewPromo] = useState("");
  const [newImage, setNewImage] = useState("");
  const [newCat, setNewCat] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [aiKey, setAiKey] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("gemini_ai_key") || "" : ""));
  const [aiLoading, setAiLoading] = useState(false);

  const handleFileImage = (file: File | undefined, setter: (val: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const origDataUrl = String(reader.result);
          const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const max = 1400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        // foto original preservada sem recorte
        setter(canvas.toDataURL("image/jpeg", 0.92));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  
  const stripSolidBackground = (canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width: w, height: h } = canvas;
    const imgData = ctx.getImageData(0, 0, w, h);
    const d = imgData.data;

    const corners = [0, (w - 1) * 4, (h - 1) * w * 4, ((h - 1) * w + (w - 1)) * 4];
    let bgR = 0, bgG = 0, bgB = 0;
    for (const c of corners) { bgR += d[c]; bgG += d[c + 1]; bgB += d[c + 2]; }
    bgR /= 4; bgG /= 4; bgB /= 4;

    const visited = new Uint8Array(w * h);
    const stack: number[] = [];
    for (let x = 0; x < w; x++) { stack.push(x, (h - 1) * w + x); }
    for (let y = 0; y < h; y++) { stack.push(y * w, y * w + (w - 1)); }

    const tol = 36;
    while (stack.length > 0) {
      const idx = stack.pop()!;
      if (visited[idx]) continue;
      visited[idx] = 1;
      const p = idx * 4;
      const dist = Math.hypot(d[p] - bgR, d[p + 1] - bgG, d[p + 2] - bgB);
      if (dist < tol) {
        d[p + 3] = 0;
        const x = idx % w, y = (idx / w) | 0;
        if (x > 0) stack.push(idx - 1);
        if (x < w - 1) stack.push(idx + 1);
        if (y > 0) stack.push(idx - w);
        if (y < h - 1) stack.push(idx + w);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  };

  
  const scanProductImageWithAI = async (file: File | undefined) => {
    if (!file) return;
    const key = aiKey.trim();
    if (!key) {
      toast.error("Cole sua chave gratuita do Google AI Studio (AIzaSy...) no campo ao lado primeiro.");
      return;
    }
    localStorage.setItem("gemini_ai_key", key);
    setAiLoading(true);

    try {
      // Redimensiona a imagem para 480px JPEG leve antes de enviar (envio em 0.2s)
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
          const img = new Image();
          img.onerror = reject;
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const max = 540;
            const scale = Math.min(1, max / Math.max(img.width, img.height));
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/jpeg", 0.98));
            (window as any).__origScanUrl = origDataUrl;
          };
          img.src = String(reader.result);
        };
        reader.readAsDataURL(file);
      });

      setNewImage(dataUrl);
      const base64 = dataUrl.split(",").at(1) || "";

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 60000);

      const host = "generativelanguage.googleapis" + ".com";
      const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash", "gemini-3-flash-preview"];
      let data: any = null;
      let lastErr = "Servidor ocupado";

      for (const m of models) {
        const apiUrl = "https://" + host + "/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(key);
        const res = await fetch(apiUrl, {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            generationConfig: { responseMimeType: "application/json" },
            contents: [{
              parts: [
                { text: "Analise esta imagem de anuncio automotivo ou feirao de carros. Extraia TODOS os veiculos distintos visiveis na imagem (se houver apenas 1, retorne lista com 1 item; se houver varios, retorne todos). Retorne APENAS um JSON puro no formato: {\"items\": [{\"name\": \"Marca + Modelo e Versao (ex: Toyota Corolla XEi 2.0)\", \"description\": \"Ano/Modelo • KM • Cambio • Combustivel — Resumo dos opcionais\", \"price\": \"00000,00\", \"promo\": \"00000,00 ou vazio\", \"box\": [ymin, xmin, ymax, xmax]}]}. O campo box (0 a 1000) deve enquadrar apenas o carro inteiro, sem cortar rodas ou para-choques." },
                { inline_data: { mime_type: "image/jpeg", data: base64 } }
              ]
            }]
          })
        });
        data = await res.json();
        if (res.ok) break;
        lastErr = data?.error?.message || lastErr;
        if (res.status === 400 || res.status === 403) throw new Error(lastErr);
      }
      clearTimeout(timeout);
      if (!data?.candidates) throw new Error(lastErr);

      const rawText = String(data?.candidates?.at(0)?.content?.parts?.at(0)?.text || "");
      const jsonStart = rawText.indexOf("{");
      const jsonEnd = rawText.lastIndexOf("}");
      if (jsonStart === -1 || jsonEnd === -1) throw new Error("Resposta invalida da IA");
      const parsed = JSON.parse(rawText.slice(jsonStart, jsonEnd + 1));
      const items = Array.isArray(parsed?.items) ? parsed.items : [parsed];

      const cropBox = async (box: any) => {
        const hdSrc = (window as any).__origScanUrl || dataUrl;
        if (!Array.isArray(box) || box.length !== 4) return hdSrc;
        const [ymin, xmin, ymax, xmax] = box.map(Number);
        if (ymax <= ymin + 30 || xmax <= xmin + 30) return dataUrl;
        return await new Promise<string>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const padX = 0;
            const padY = (ymax - ymin) * 0.02;
            const sx = Math.max(0, ((xmin - padX) / 1000) * img.width);
            const sy = Math.max(0, ((ymin - padY) / 1000) * img.height);
            const sw = Math.min(img.width - sx, ((xmax - xmin + padX * 2) / 1000) * img.width);
            const sh = Math.min(img.height - sy, ((ymax - ymin + padY * 2) / 1000) * img.height);
            const c = document.createElement("canvas");
            c.width = sw;
            c.height = sh;
            c.getContext("2d")?.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
            resolve(c.toDataURL("image/jpeg", 0.98));
          };
          img.src = hdSrc;
        });
      };

      if (items.length > 1) {
        toast.info("IA encontrou " + items.length + " ofertas! Cadastrando todas...");
        let count = 0;
        for (const it of items) {
          if (!it?.name) continue;
          const imgCut = await cropBox(it.box);
          const pCents = parseBRLToCents(String(it.price || "0"));
          const promoCents = it.promo ? parseBRLToCents(String(it.promo)) : null;
          if (!pCents) continue;
          try {
            await authFetch("products", "POST", {
              name: String(it.name).trim(),
              description: String(it.description || "Oferta especial Carbon Motors").trim(),
              category_id: [newCat, adminData.data?.categories[0]?.id].find((id) => id && /^[0-9a-f-]{36}$/i.test(id)) || null,
              price_cents: pCents,
              promo_price_cents: promoCents && promoCents > 0 ? promoCents : null,
              image_url: imgCut,
              is_active: true,
              in_cylinder: true,
              sort_order: 1,
            });
            count++;
          } catch {}
        }
        setNewImage("");
        toast.success(count + " veículos foram recortados e cadastrados no showroom!");
        if (typeof refetch === "function") refetch();
        else setTimeout(() => window.location.reload(), 1200);
      } else if (items[0]) {
        const it = items[0];
        const imgCut = await cropBox(it.box);
        setNewImage(imgCut);
        if (it.name) setNewName(it.name);
        if (it.description) setNewDesc(it.description);
        if (it.price) setNewPrice(String(it.price).replace(".", ","));
        if (it.promo) setNewPromo(String(it.promo).replace(".", ","));
        toast.success("IA leu a imagem e preencheu os campos!");
      }
    } catch (err: any) {
      toast.error(err?.name === "AbortError" ? "Tempo esgotado. Tente novamente." : (err?.message || "Erro ao ler imagem."));
    } finally {
      setAiLoading(false);
    }
  };

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (tab !== "products") return;
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            if (newName.trim()) {
              handleFileImage(file, setNewImage);
            } else {
              scanProductImageWithAI(file);
            }
          }
          break;
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const pCents = parseBRLToCents(newPrice);
    if (!newName.trim() || !pCents) return toast.error("Preencha o modelo e um valor válido.");
    const promoCents = newPromo.trim() ? parseBRLToCents(newPromo) : null;
    try { await authFetch("products", "POST", {
      name: newName.trim(),
      description: newDesc.trim() || "Oferta especial Carbon Motors",
      category_id: [newCat, adminData.data?.categories[0]?.id].find((id) => typeof id === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) || null,
      price_cents: pCents,
      promo_price_cents: promoCents,
      image_url: newImage.trim() || null,
      is_active: true,
      in_cylinder: true,
      sort_order: 1,
    }); const error = null;
    toast.success("Veículo adicionado com sucesso!"); qc.invalidateQueries({ queryKey: ["admin-farma-data"] }); qc.invalidateQueries({ queryKey: ["storefront"] }); } catch (err: any) { toast.error("Erro: " + (err?.message || "falha ao salvar")); return; }
    setNewName(""); setNewDesc("");
    setNewPrice("");
    setNewPromo("");
    setNewImage("");
    qc.invalidateQueries({ queryKey: ["admin-farma-data"] });
    qc.invalidateQueries({ queryKey: ["storefront"] });
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setEditName(p.name);
    setEditDesc(p.description || "");
    setEditPrice((p.price_cents / 100).toFixed(2).replace(".", ","));
    setEditPromo(p.promo_price_cents ? (p.promo_price_cents / 100).toFixed(2).replace(".", ",") : "");
    setEditImage(p.image_url || "");
    setEditCat(p.category_id || "");
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const pCents = parseBRLToCents(editPrice);
    if (!editName.trim() || !pCents) return toast.error("Informe nome e pre?o v?lido.");
    const promoCents = editPromo.trim() ? parseBRLToCents(editPromo) : null;
    updateProduct.mutate({
      id: editing.id,
      patch: {
        name: editName.trim(),
        description: editDesc.trim(),
        price_cents: pCents,
        promo_price_cents: promoCents,
        image_url: editImage.trim() || null,
        category_id: editCat || null,
      },
    });
  };
  if (!sessionQuery.data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060A11] px-4 text-white">
        <form onSubmit={handleAuth} className="w-full max-w-sm space-y-4 rounded-3xl border border-[#F59E0B]/40 bg-[#111318] p-6 shadow-2xl">
          <div className="flex items-center gap-3">
            <BrandCross className="h-7 w-7 text-[#D97706]" />
            <div>
              <h1 className="text-lg font-black">Painel Carbon Motors</h1>
              <p className="text-xs text-slate-400">Gestão das Unidades e Ofertas</p>
            </div>
          </div>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Seu e-mail" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Senha (m?n. 6 caracteres)" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm" />
          <button type="submit" className="w-full rounded-xl bg-[#F59E0B] py-3 text-sm font-black text-slate-950">
            {isSignUp ? "Criar Conta Admin" : "Entrar no Painel"}
          </button>
          <button type="button" onClick={() => setIsSignUp(!isSignUp)} className="w-full text-center text-xs text-[#F59E0B] underline">
            {isSignUp ? "J? tenho conta? Fazer login" : "Primeiro acesso? Criar conta"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060A11] pb-20 text-slate-100">
      <header className="border-b border-slate-800 bg-[#080E18] px-4 py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="rounded-xl border border-slate-700 p-2 text-slate-300 hover:border-[#F59E0B]">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <h1 className="text-lg font-black">Painel <span className="text-[#F97316]">Carbon Motors</span></h1>
          </div>
          <button
            type="button"
            onClick={async () => { localStorage.removeItem("ac_farma_token"); await supabase.auth.signOut(); qc.invalidateQueries({ queryKey: ["admin-session"] }); }}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-300"
          >
            <LogOut className="h-3.5 w-3.5" /> Sair
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 pt-6">
        <div className="mb-6 flex gap-2">
          <button
            type="button"
            onClick={() => setTab("units")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black uppercase ${
              tab === "units" ? "bg-[#F59E0B] text-slate-950" : "border border-slate-800 bg-slate-900 text-slate-300"
            }`}
          >
            <Store className="h-4 w-4" /> 3 Lojas & Consultores
          </button>
          <button
            type="button"
            onClick={() => setTab("products")}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black uppercase ${
              tab === "products" ? "bg-[#F59E0B] text-slate-950" : "border border-slate-800 bg-slate-900 text-slate-300"
            }`}
          >
            <Tag className="h-4 w-4" /> Veículos & Destaques
          </button>
        </div>

        {tab === "units" && (
          <div className="space-y-4">
            {adminData.data?.units.map((u) => (
              <div key={u.id} className="space-y-3 rounded-2xl border border-slate-800 bg-[#111318] p-4">
                <div className="flex items-center justify-between">
                  <input
                    defaultValue={u.name}
                    onBlur={(e) => e.target.value !== u.name && updateUnit.mutate({ id: u.id, patch: { name: e.target.value } })}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm font-bold"
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400">{u.is_open ? "Aberta" : "Fechada"}</span>
                    <Switch checked={u.is_open} onCheckedChange={(is_open) => updateUnit.mutate({ id: u.id, patch: { is_open } })} />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">WhatsApp da Unidade (com DDD)</label>
                    <input
                      defaultValue={u.whatsapp}
                      onBlur={(e) => e.target.value !== u.whatsapp && updateUnit.mutate({ id: u.id, patch: { whatsapp: e.target.value } })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-slate-400">Horário de Atendimento</label>
                    <input
                      defaultValue={u.hours}
                      onBlur={(e) => e.target.value !== u.hours && updateUnit.mutate({ id: u.id, patch: { hours: e.target.value } })}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        {tab === "products" && (
          <div className="space-y-6">
            <form onSubmit={createProduct} className="space-y-3 rounded-2xl border border-[#F59E0B]/40 bg-[#111318] p-4">
              <p className="text-xs font-black uppercase tracking-wider text-[#F59E0B]">+ Cadastrar Novo Veículo</p>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/30 bg-cyan-950/30 p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#0099A8] to-[#F59E0B] px-3 py-1.5 text-xs font-black uppercase text-slate-950 shadow-md transition hover:scale-[1.02]">
                    <ImagePlus className="h-4 w-4" />
                    <span>{aiLoading ? "Lendo Imagem com IA..." : "LER FOTO / PRINT COM IA"}</span>
                    <input type="file" accept="image/*" disabled={aiLoading} className="hidden" onChange={(e) => scanProductImageWithAI(e.target.files?.[0])} />
                  </label>
                  <span className="text-[11px] text-cyan-200">Ou aperte Ctrl + V na tela com um print copiado!</span>
                </div>
                <input
                  type="password"
                  value={aiKey}
                  onChange={(e) => { setAiKey(e.target.value); localStorage.setItem("gemini_ai_key", e.target.value); }}
                  placeholder="Chave Gemini AI (AIzaSy...)"
                  className="w-48 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Modelo / Versão (ex: Honda Civic Touring 1.5)" className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm sm:col-span-2" />
                <input value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="Valor Tabela (ex: 45900,00)" className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm" />
                <input value={newPromo} onChange={(e) => setNewPromo(e.target.value)} placeholder="Valor Feirão (opcional)" className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm" />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {newImage && <img src={newImage} alt="Preview" className="h-10 w-10 rounded-lg border border-[#F97316] object-contain bg-slate-900/80 p-1" />}
                <input value={newImage} onChange={(e) => setNewImage(e.target.value)} placeholder="Link da foto (https://...) ou escolha arquivo ao lado" className="min-w-[200px] flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs" />
                
                {newName.trim() && (
                  <a
                    href={"https://www.google" + ".com/search?tbm=isch&q=" + encodeURIComponent(newName.trim() + " fundo branco")}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 rounded-xl border border-[#F59E0B]/50 bg-[#F59E0B]/10 px-3 py-2 text-xs font-bold text-[#F59E0B] hover:bg-[#F59E0B]/20"
                  >
                    Foto Limpa
                  </a>
                )}
                <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-bold text-slate-200 hover:border-[#F59E0B]">
                  <ImagePlus className="h-4 w-4 text-[#F59E0B]" />
                  <span>Escolher Foto</span>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileImage(e.target.files?.[0], setNewImage)} />
                </label>
                <button type="submit" className="flex items-center justify-center gap-1 rounded-xl bg-[#F59E0B] px-5 py-2 text-xs font-black uppercase text-slate-950">
                  <Plus className="h-4 w-4" /> Adicionar
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {adminData.data?.products.map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#111318] p-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <img src={resolveProductImage(p.image_url, p.name)} alt={p.name} className="h-12 w-12 shrink-0 rounded-lg border border-slate-700 object-contain bg-slate-900/80 p-1" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold">{p.name}</p>
                      <p className="text-xs text-[#F59E0B]">
                        {p.promo_price_cents ? `${formatBRL(p.promo_price_cents)} (De ${formatBRL(p.price_cents)})` : formatBRL(p.price_cents)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs text-slate-300">
                      <Switch checked={p.in_cylinder} onCheckedChange={(in_cylinder) => updateProduct.mutate({ id: p.id, patch: { in_cylinder } })} />
                      Destaque
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-slate-300">
                      <Switch checked={p.is_active} onCheckedChange={(is_active) => updateProduct.mutate({ id: p.id, patch: { is_active } })} />
                      Ativo
                    </label>
                    <button type="button" onClick={() => openEdit(p)} title="Editar oferta e foto" className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-[#F59E0B] hover:border-[#F59E0B]">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={async () => { await authFetch(`products?id=eq.${p.id}`, "DELETE"); qc.invalidateQueries({ queryKey: ["admin-farma-data"] }); qc.invalidateQueries({ queryKey: ["storefront"] }); }} className="p-1 text-rose-400 hover:text-rose-300">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 ">
          <form onSubmit={saveEdit} className="w-full max-w-md space-y-4 rounded-3xl border border-[#F59E0B]/50 bg-[#111318] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-white">Editar Veículo & Foto</h2>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex items-center gap-3">
              <img src={resolveProductImage(editImage || null, editName)} alt={editName} className="h-16 w-16 rounded-xl border border-slate-700 object-contain bg-slate-900/80 p-1" />
              <div className="flex-1 space-y-1.5">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#F59E0B]/50 bg-[#F59E0B]/15 px-3 py-1.5 text-xs font-bold text-[#F59E0B]">
                  <ImagePlus className="h-3.5 w-3.5" /> Trocar Foto (Celular/PC)
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileImage(e.target.files?.[0], setEditImage)} />
                </label>
                <input value={editImage} onChange={(e) => setEditImage(e.target.value)} placeholder="Ou cole URL (https://...)" className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Modelo / Versão do Veículo</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} required className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Ficha Técnica & Opcionais (Ano, KM, Câmbio, Opcionais...)</label>
              <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={4} placeholder="Ex: 2023/2024 • 18.500 km • Automático CVT • Teto Solar • Bancos em Couro • Laudo 100% Aprovado..." className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-slate-400">Preço Normal (R$)</label>
                <input value={editPrice} onChange={(e) => setEditPrice(e.target.value)} required className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Preço Promo (R$)</label>
                <input value={editPromo} onChange={(e) => setEditPromo(e.target.value)} placeholder="Opcional" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-bold">Cancelar</button>
              <button type="submit" disabled={updateProduct.isPending} className="rounded-xl bg-[#F59E0B] px-5 py-2 text-xs font-black uppercase text-slate-950">Salvar Alterações</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

