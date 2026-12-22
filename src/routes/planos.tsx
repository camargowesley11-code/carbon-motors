import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Building2, CheckCircle2, Eye, EyeOff, MessageCircle, Minus, Plus, ShieldCheck, Smartphone, Sparkles, Star } from "lucide-react";

export const Route = createFileRoute("/planos")({
  component: PlanosComerciais,
});

function parseBRL(val: string): number {
  const clean = val.replace(/[^\d,.-]/g, "").replace(/\./g, "").replace(",", ".");
  const n = parseFloat(clean);
  return isNaN(n) ? 0 : n;
}

function fmtBRL(n: number): string {
  return n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function PlanosComerciais() {
  const [hidePrices, setHidePrices] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");

  const [startPrice, setStartPrice] = useState("149,00");
  const [proPrice, setProPrice] = useState("497,00");
  const [proMonthly, setProMonthly] = useState("49,90");
  const [corpPrice, setCorpPrice] = useState("1.190,00");
  const [corpMonthly, setCorpMonthly] = useState("99,00");
  const [domainPrice, setDomainPrice] = useState("60,00");
  const [withDomain, setWithDomain] = useState<Record<string, boolean>>({ start: false, pro: false, corp: false });

  // Quantidade de placas extras por plano: [displays (89,90), normais (79,90)]
  const [extras, setExtras] = useState<Record<string, { disp: number; norm: number }>>({
    start: { disp: 0, norm: 0 },
    pro: { disp: 0, norm: 0 },
    corp: { disp: 0, norm: 0 },
  });

  const changeExtra = (key: string, type: "disp" | "norm", delta: number) => {
    setExtras((prev) => ({
      ...prev,
      [key]: { ...prev[key], [type]: Math.max(0, prev[key][type] + delta) },
    }));
  };

  const calcPlan = (key: string, baseStr: string) => {
    const base = parseBRL(baseStr);
    const { disp, norm } = extras[key];
    const totalQty = disp + norm;
    const rawExtras = disp * 89.9 + norm * 79.9;
    // Desconto progressivo automático nas placas extras: 10% para 5+, 5% para 3+
    const discRate = totalQty >= 5 ? 0.1 : totalQty >= 3 ? 0.05 : 0;
    const netExtras = rawExtras * (1 - discRate);
    const domCost = withDomain[key] ? parseBRL(domainPrice) : 0;
    return {
      total: base + netExtras + domCost,
      hasDomain: !!withDomain[key],
      domCost,
      disp,
      norm,
      discPct: Math.round(discRate * 100),
      saved: rawExtras - netExtras,
    };
  };

  const sendProposal = (planTitle: string, key: string, baseStr: string, monthly?: string) => {
    const c = calcPlan(key, baseStr);
    const digits = clientPhone.replace(/\D/g, "");
    const target = digits.length >= 10 ? (digits.length <= 11 ? `55${digits}` : digits) : "";
    const greeting = clientName.trim() ? `Olá *${clientName.trim()}*, tudo bem?` : "Olá, tudo bem?";
    const lines = [
      greeting,
      "Segue o resumo da proposta comercial que montamos:",
      "",
      `🚀 *Plano:* ${planTitle}`,
    ];
    if (c.disp > 0) lines.push(`➕ *Displays NFC Extras:* ${c.disp}x (R$ 89,90/un)`);
    if (c.norm > 0) lines.push(`➕ *Placas NFC Extras:* ${c.norm}x (R$ 79,90/un)`);
    if (c.discPct > 0) lines.push(`🎁 *Desconto por quantidade aplicado:* ${c.discPct}% OFF nas placas extras (-R$ ${fmtBRL(c.saved)})`);
    lines.push(`💰 *Investimento Total:* R$ ${fmtBRL(c.total)}`);
    lines.push(monthly ? `🔄 *Manutenção / Suporte opcional:* R$ ${monthly}/mês` : "✅ *Sem mensalidade obrigatória*");
    lines.push("", "Pronta entrega das Placas NFC e implantação imediata!");
    const base = "https://" + "wa.me/";
    window.open(`${base}${target}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank");
  };
  const renderExtrasBox = (key: string, accent: string) => {
    const { disp, norm } = extras[key];
    const totalQty = disp + norm;
    const discPct = totalQty >= 5 ? 10 : totalQty >= 3 ? 5 : 0;
    return (
      <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-bold uppercase tracking-wider text-slate-400">+ Adicionar Placas NFC</span>
          {discPct > 0 && (
            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-black text-emerald-300">
              {discPct}% OFF aplicado!
            </span>
          )}
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span>Display Balcão <strong className="text-slate-300">(R$ 89,90)</strong></span>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => changeExtra(key, "disp", -1)} className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-700 bg-slate-900"><Minus className="h-3 w-3" /></button>
              <span className="w-5 text-center font-black">{disp}</span>
              <button type="button" onClick={() => changeExtra(key, "disp", 1)} className={`flex h-6 w-6 items-center justify-center rounded-md font-bold text-slate-950 ${accent}`}><Plus className="h-3 w-3" /></button>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span>Placa Dupla Face <strong className="text-slate-300">(R$ 79,90)</strong></span>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => changeExtra(key, "norm", -1)} className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-700 bg-slate-900"><Minus className="h-3 w-3" /></button>
              <span className="w-5 text-center font-black">{norm}</span>
              <button type="button" onClick={() => changeExtra(key, "norm", 1)} className={`flex h-6 w-6 items-center justify-center rounded-md font-bold text-slate-950 ${accent}`}><Plus className="h-3 w-3" /></button>
            </div>
          </div>
        </div>
        
        <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/80 pt-2">
          <label className="flex cursor-pointer items-center gap-1.5 text-slate-200">
            <input
              type="checkbox"
              checked={!!withDomain[key]}
              onChange={(e) => setWithDomain((prev) => ({ ...prev, [key]: e.target.checked }))}
              className="h-3.5 w-3.5 accent-emerald-400"
            />
            <span>Domínio <strong>.com.br</strong> (1 ano)</span>
          </label>
          <div className="flex items-center gap-0.5 text-slate-300">
            <span>+R$</span>
            <input
              type="text"
              value={domainPrice}
              onChange={(e) => setDomainPrice(e.target.value)}
              className="w-11 bg-transparent text-right font-bold text-white focus:outline-none"
            />
          </div>
        </div>
        <p className="mt-1.5 text-[10px] text-slate-500">Desconto automático: 5% (3+ un) • 10% (5+ un)</p>
      </div>
    );
  };

  const cStart = calcPlan("start", startPrice);
  const cPro = calcPlan("pro", proPrice);
  const cCorp = calcPlan("corp", corpPrice);

  return (
    <div
      className="relative min-h-screen overflow-hidden bg-[#060A11] px-4 py-6 text-slate-100 sm:px-8"
      style={{
        backgroundImage: "radial-gradient(rgba(0, 165, 181, 0.18) 1px, transparent 1px)",
        backgroundSize: "26px 26px",
        animation: "gridDrift 14s linear infinite",
      }}
    >
      
      <style>{`
        @keyframes floatGlow1 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(60px, 35px) scale(1.12); }
        }
        @keyframes floatGlow2 {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(-55px, -30px) scale(1.15); }
        }
        @keyframes gridDrift {
          0% { background-position: 0 0; }
          100% { background-position: 52px 52px; }
        }
        @keyframes shimmerSweep {
          0% { transform: translateX(-120%) skewX(-20deg); }
          60%, 100% { transform: translateX(240%) skewX(-20deg); }
        }
        @keyframes borderSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#EA580C]/20 blur-3xl"
        style={{ animation: "floatGlow1 11s ease-in-out infinite" }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl"
        style={{ animation: "floatGlow2 13s ease-in-out infinite" }}
      />
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#111318]/90 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <input type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Nome do Cliente / Loja..." className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white" />
            <input type="text" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="WhatsApp (47)..." className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-white" />
          </div>
          <button type="button" onClick={() => setHidePrices(!hidePrices)} className="flex items-center gap-1.5 rounded-xl border border-[#EA580C]/40 bg-[#EA580C]/15 px-3 py-1.5 text-xs font-bold text-[#00D4E8]">
            {hidePrices ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {hidePrices ? "Mostrar Valores" : "Ocultar Valores"}
          </button>
        </div>

        <div className="mb-8 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EA580C]/40 bg-[#EA580C]/10 px-3.5 py-1 text-xs font-black uppercase tracking-widest text-[#00D4E8]">
            <Sparkles className="h-3.5 w-3.5" /> Soluções Digitais & Automação Local
          </span>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-4xl">
            Domine o <span className="text-[#F97316]">Google</span> e automatize seu <span className="text-emerald-400">WhatsApp</span>
          </h1>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* CARD 1 */}
          <div className="relative flex flex-col justify-between rounded-3xl bg-[#111318] p-6 transition duration-300 hover:-translate-y-1.5" style={{ animation: "fadeUp 0.5s ease-out both" }}><div className="pointer-events-none absolute -inset-[2px] -z-20 overflow-hidden rounded-[26px]"><div className="absolute -inset-[120%] bg-[conic-gradient(from_0deg,transparent_0%,transparent_72%,#00D4E8_86%,#38BDF8_95%,transparent_100%)]" style={{ animation: "borderSpin 4.5s linear infinite" }} /></div><div className="pointer-events-none absolute inset-0 -z-10 rounded-3xl bg-[#111318]" />
            <div>
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-amber-300"><Star className="h-5 w-5 fill-amber-300" /></div>
              <h2 className="text-lg font-black text-white">Pacote Start</h2>
              <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">Presença Google</p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /><span><strong>1 Display NFC Balcão</strong> + <strong>1 Placa NFC</strong></span></li>
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /><span>Link direto para <strong>5 estrelas Google</strong></span></li>
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /><span><strong>Zero mensalidade</strong></span></li>
              </ul>
              {renderExtrasBox("start", "bg-amber-400")}
            </div>
            <div className="mt-5 border-t border-slate-800 pt-4">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
                <span>Base (editável)</span>
                {cStart.saved > 0 && <span className="text-emerald-400">Economia: R$ {fmtBRL(cStart.saved)}</span>}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-400">Base R$</span>
                  <input type="text" value={hidePrices ? "" : startPrice} onChange={(e) => { setHidePrices(false); setStartPrice(e.target.value); }} className="w-20 bg-transparent text-sm font-bold text-slate-300 focus:outline-none" />
                </div>
                <span className="text-lg font-black text-white">{hidePrices ? "R$ ___" : `R$ ${fmtBRL(cStart.total)}`}</span>
              </div>
              <button type="button" onClick={() => sendProposal("Pacote Start (Kit Placas NFC Google)", "start", startPrice)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-black uppercase text-white hover:border-amber-400">
                <MessageCircle className="h-4 w-4 text-emerald-400" /> Enviar Proposta
              </button>
            </div>
          </div>

          {/* CARD 2 */}
          <div className="relative flex flex-col justify-between rounded-3xl bg-[#0C182B] p-6 shadow-[0_0_35px_rgba(0,165,181,0.22)] transition duration-300 hover:-translate-y-2" style={{ animation: "fadeUp 0.65s ease-out both" }}>
            <div className="pointer-events-none absolute -inset-[2.5px] -z-20 overflow-hidden rounded-[26px]"><div className="absolute -inset-[120%] bg-[conic-gradient(from_0deg,transparent_0%,transparent_65%,#00D4E8_82%,#38BDF8_94%,transparent_100%)]" style={{ animation: "borderSpin 3.2s linear infinite" }} /></div><div className="pointer-events-none absolute inset-0 -z-10 rounded-3xl bg-[#0C182B]" />
            <span className="absolute -top-3.5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-gradient-to-r from-[#0099A8] to-[#00D4E8] px-4 py-1 text-[11px] font-black uppercase text-slate-950 shadow-[0_0_18px_rgba(0,212,232,0.75)]">★ Mais Vendido — Loja Única</span>
            <div>
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#F97316]/50 bg-[#EA580C]/20 text-[#00D4E8]"><Smartphone className="h-5 w-5" /></div>
              <h2 className="text-lg font-black text-white">Combo Pro Local</h2>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00D4E8]">Plataforma + Kit NFC</p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-200">
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D4E8]" /><span><strong>Plataforma Digital</strong> + Checkout WhatsApp (0% taxa)</span></li>
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D4E8]" /><span><strong>Painel Admin no celular</strong> (preços, fotos e horários)</span></li>
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D4E8]" /><span><strong>1 Display NFC Balcão + 1 Placa NFC</strong> inclusos</span></li>
              </ul>
              {renderExtrasBox("pro", "bg-[#F97316]")}
            </div>
            <div className="mt-5 border-t border-[#EA580C]/30 pt-4">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
                <span>Total Implantação</span>
                {cPro.saved > 0 && <span className="text-emerald-400">Economia: R$ {fmtBRL(cPro.saved)}</span>}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-[#EA580C]/50 bg-slate-950 px-3 py-2">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-400">Base R$</span>
                  <input type="text" value={hidePrices ? "" : proPrice} onChange={(e) => { setHidePrices(false); setProPrice(e.target.value); }} className="w-20 bg-transparent text-sm font-bold text-slate-300 focus:outline-none" />
                </div>
                <span className="text-lg font-black text-[#00D4E8]">{hidePrices ? "R$ ___" : `R$ ${fmtBRL(cPro.total)}`}</span>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 px-3 py-1.5 text-xs">
                <span className="text-slate-400">Manutenção opcional/mês:</span>
                <div className="flex items-center gap-1 font-bold text-white">
                  <span>R$</span>
                  <input type="text" value={hidePrices ? "" : proMonthly} onChange={(e) => { setHidePrices(false); setProMonthly(e.target.value); }} className="w-14 bg-transparent text-right focus:outline-none" />
                </div>
              </div>
              <button type="button" onClick={() => sendProposal("Combo Pro Local (Plataforma + Kit NFC)", "pro", proPrice, proMonthly)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0099A8] to-[#F97316] py-3 text-xs font-black uppercase text-slate-950">
                <MessageCircle className="h-4 w-4" /> Fechar & Enviar Proposta
              </button>
            </div>
          </div>
          {/* CARD 3 */}
          <div className="relative flex flex-col justify-between rounded-3xl bg-[#111318] p-6 transition duration-300 hover:-translate-y-1.5" style={{ animation: "fadeUp 0.8s ease-out both" }}><div className="pointer-events-none absolute -inset-[2px] -z-20 overflow-hidden rounded-[26px]"><div className="absolute -inset-[120%] bg-[conic-gradient(from_0deg,transparent_0%,transparent_72%,#00D4E8_86%,#38BDF8_95%,transparent_100%)]" style={{ animation: "borderSpin 4.5s linear infinite" }} /></div><div className="pointer-events-none absolute inset-0 -z-10 rounded-3xl bg-[#111318]" />
            <div>
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-500/15 text-rose-400"><Building2 className="h-5 w-5" /></div>
              <h2 className="text-lg font-black text-white">Pacote Rede / Filiais</h2>
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-400">Corporativo Multi-Unidades</p>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" /><span><strong>Plataforma Unificada</strong> (seletor de filial)</span></li>
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" /><span><strong>Showroom 3D Interativo</strong> + Receita no WhatsApp</span></li>
                <li className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" /><span><strong>6 Displays NFC de Balcão inclusos</strong> (2 por loja)</span></li>
              </ul>
              {renderExtrasBox("corp", "bg-rose-400")}
            </div>
            <div className="mt-5 border-t border-slate-800 pt-4">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase text-slate-400">
                <span>Total Rede</span>
                {cCorp.saved > 0 && <span className="text-emerald-400">Economia: R$ {fmtBRL(cCorp.saved)}</span>}
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-400">Base R$</span>
                  <input type="text" value={hidePrices ? "" : corpPrice} onChange={(e) => { setHidePrices(false); setCorpPrice(e.target.value); }} className="w-24 bg-transparent text-sm font-bold text-slate-300 focus:outline-none" />
                </div>
                <span className="text-lg font-black text-white">{hidePrices ? "R$ ___" : `R$ ${fmtBRL(cCorp.total)}`}</span>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-1.5 text-xs">
                <span className="text-slate-400">Suporte Rede/mês:</span>
                <div className="flex items-center gap-1 font-bold text-white">
                  <span>R$</span>
                  <input type="text" value={hidePrices ? "" : corpMonthly} onChange={(e) => { setHidePrices(false); setCorpMonthly(e.target.value); }} className="w-14 bg-transparent text-right focus:outline-none" />
                </div>
              </div>
              <button type="button" onClick={() => sendProposal("Pacote Corporativo Rede Multi-Unidades", "corp", corpPrice, corpMonthly)} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-black uppercase text-white hover:border-rose-400">
                <MessageCircle className="h-4 w-4 text-rose-400" /> Enviar Proposta Rede
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800/80 bg-[#080E18] px-5 py-3 text-xs text-slate-400">
          <span className="flex items-center gap-2 font-semibold text-slate-300">
            <ShieldCheck className="h-4 w-4 text-[#F97316]" />
            Atendimento presencial em Papanduva & Região • Entrega imediata das Placas NFC
          </span>
          <span>Toque em + para somar placas com desconto automático</span>
        </div>
      </div>
    </div>
  );
}

