import { useMemo, useRef, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, MapPin, MessageCircle, Plus, Search, ShoppingBag, Sparkles, Trash2 } from "lucide-react";

import { BrandCross } from "@/components/store/BrandCross";
import { resolveProductImage } from "@/lib/product-images";
import { Cylinder3D } from "@/components/store/Cylinder3D";
import {
  buildOrderMessage,
  cartCount,
  cartTotalCents,
  discountPercent,
  effectivePriceCents,
  formatBRL,
  hasPromo,
  whatsappUrl,
  type CartLine,
  type Product,
} from "@/lib/store";
import { storefrontQuery } from "@/lib/store-queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  component: FarmaHome,
});

const cleanStr = (s?: string | null) => (s || "")
    .replace(/P\?tio/g, "Pátio")
    .replace(/S\?b/g, "Sáb")
    .replace(/\?s /g, "às ")
    .replace(/ \? /g, " — ")
    .replace(/\u00e2\u20ac\u00a2|â€¢/g, "•")
    .replace(/\?/g, "•")
    .replace(/\uFFFD/g, "•");

const fixDbText = (s?: string | null) => (s || "")
  .replace(/P\?tio/g, "P?tio")
  .replace(/S\?b/g, "S?b")
  .replace(/\?s /g, "?s ")
  .replace(/ \? /g, " ? ")
  .replace(/\uFFFD/g, "?");

function FarmaHome() {
  const { data } = useSuspenseQuery(storefrontQuery);
  const [selectedUnitId, setSelectedUnitId] = useState<string>(data.units[0]?.id || "");
  const [activeCat, setActiveCat] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const tradeRef = useRef<HTMLInputElement>(null);
  
  const [payment, setPayment] = useState<string>("À Vista / Pix");

  const unit = useMemo(
    () => data.units.find((u) => u.id === selectedUnitId) || data.units[0],
    [data.units, selectedUnitId],
  );

  const cylinderItems = useMemo(() => data.products.filter((p) => p.in_cylinder), [data.products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.products.filter((p) => {
      const matchCat = activeCat === "all" || p.category_id === activeCat;
      const matchQuery = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [data.products, activeCat, search]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const idx = prev.findIndex((l) => l.product.id === product.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const changeQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) => (l.product.id === productId ? { ...l, quantity: l.quantity + delta } : l))
        .filter((l) => l.quantity > 0),
    );
  };

  const rxLink = unit
    ? whatsappUrl(unit.whatsapp, `Olá! Gostaria de enviar a foto da minha Proposta médica para orçamento na *${unit.name}*.`)
    : null;
  const consultLink = unit
    ? whatsappUrl(unit.whatsapp, `Olá! Preciso de atendimento rápido com um farmacêutico da *${unit.name}*.`)
    : null;

  const sendOrder = () => {
    const info = tradeRef.current?.value.trim() || "";
    const nome = nameRef.current?.value.trim() || "";
    if (!unit || cart.length === 0 || !info) return alert("Informe seu veículo na troca ou cidade.");
    const msg = buildOrderMessage({ unitName: cleanStr(unit.name), lines: cart, customerName: nome, address: info, payment: payment as any });
    const url = whatsappUrl(unit.whatsapp, msg);
    if (url) window.open(url, "_blank");
  };

  const totalItems = cartCount(cart);
  const totalValue = cartTotalCents(cart);
  return (
    <div
      className="relative min-h-screen overflow-x-hidden bg-[#0A0B0D] pb-28 text-slate-100"
      style={{
        backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.02) 0px, rgba(255,255,255,0.02) 2px, transparent 2px, transparent 8px)",
        backgroundSize: "24px 24px",
      }}
    >
      <div className="pointer-events-none absolute left-1/2 top-0 h-[340px] w-[680px] -translate-x-1/2 transform-gpu rounded-full bg-[#F59E0B]/15 hidden" />
      <div className="pointer-events-none absolute right-0 top-[520px] h-[300px] w-[420px] transform-gpu rounded-full bg-[#D97706]/10 hidden" />

      <header className="relative z-10 border-b border-[#F59E0B]/25 bg-[#0F1115]/90 ">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D97706]/50 bg-[#D97706]/15 shadow-[0_0_20px_rgba(245, 158, 11,0.3)]">
              <span className="text-xl font-black text-amber-400">CM</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight text-white sm:text-2xl">
                  CARBON <span className="text-[#F59E0B]">MOTORS</span>
                </h1>
                <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  ● Showroom Online
                </span>
              </div>
              <p className="text-xs text-slate-400">Seminovos Periciados, Financiamento & Troca</p>
            </div>
          </div>

          <div className="flex items-center gap-2"><Link to="/admin" className="rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-slate-300 hover:border-[#F59E0B]">Painel</Link><div className="hidden items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300 sm:flex">
            <span>★ 4,9</span>
            <span className="text-slate-400">(410+ Google)</span></div></div>
        </div>

        </header>

      <main className="relative z-10 mx-auto max-w-5xl px-4 pt-6">
        <section className="mb-6 overflow-hidden rounded-3xl border border-amber-500/30 bg-gradient-to-r from-[#161923] via-[#11131A] to-[#0D0F14] p-5 shadow-xl sm:p-7">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-block rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-amber-400">
                Concessionária Digital • Papanduva e Região
              </span>
              <h1 className="mt-2.5 text-2xl font-black leading-tight text-white sm:text-3xl">
                Seu próximo carro periciado com <span className="text-amber-400">aprovação imediata</span>
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                Estoque selecionado com laudo cautelar 100% aprovado, garantia estendida de motor e câmbio e a melhor avaliação do seu usado na troca.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 lg:w-80 shrink-0">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3 text-center">
                <p className="text-lg font-black text-amber-400">+480</p>
                <p className="text-[11px] text-zinc-400">Carros Entregues</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3 text-center">
                <p className="text-lg font-black text-emerald-400">100%</p>
                <p className="text-[11px] text-zinc-400">Laudo Cautelar</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3 text-center">
                <p className="text-lg font-black text-amber-400">Até 60x</p>
                <p className="text-[11px] text-zinc-400">Parcelamento</p>
              </div>
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3 text-center">
                <p className="text-lg font-black text-white">1 Ano</p>
                <p className="text-[11px] text-zinc-400">Garantia Total</p>
              </div>
            </div>
          </div>
        </section>

        {data.units.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-800/80 bg-[#12141A]/80 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Unidade:</span>
              {data.units.map((u) => {
                const active = u.id === unit?.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUnitId(u.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold transition ${
                      active
                        ? "bg-amber-500 text-zinc-950 shadow-[0_0_14px_rgba(245,158,11,0.35)]"
                        : "border border-zinc-700/80 bg-zinc-900 text-zinc-300 hover:border-amber-500/50"
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${u.is_open ? "bg-emerald-400" : "bg-rose-500"}`} />
                    {cleanStr(u.name)}
                  </button>
                );
              })}
            </div>
            {unit && <span className="text-[11px] font-medium text-zinc-400">{cleanStr(unit.hours)}</span>}
          </div>
        )}
        <Cylinder3D products={cylinderItems} onAdd={addToCart} />
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-[#12141B] px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <p className="text-xs font-semibold text-zinc-300">
              Financiamento em até <span className="font-bold text-amber-400">60x</span> ou avaliação imediata do seu usado na troca:
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={rxLink || "#"} target="_blank" rel="noreferrer" className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-extrabold text-amber-400 transition hover:bg-amber-500 hover:text-zinc-950">
              Avaliar Usado na Troca
            </a>
            <a href={consultLink || "#"} target="_blank" rel="noreferrer" className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-black text-zinc-950 transition hover:brightness-105">
              Simular Financiamento
            </a>
          </div>
        </div>
        <div className="mb-6 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por marca, modelo ou ano (ex: Civic, Compass, S10)..."
              className="w-full rounded-2xl border border-slate-800 bg-[#12141A] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#F59E0B] focus:outline-none"
            />
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveCat("all")}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                activeCat === "all"
                  ? "bg-[#F59E0B] text-slate-950 shadow-[0_0_15px_rgba(245, 158, 11,0.5)]"
                  : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
              }`}
            >
              Todos os Veículos
            </button>
            {data.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCat(cat.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  activeCat === cat.id
                    ? "bg-[#F59E0B] text-slate-950 shadow-[0_0_15px_rgba(245, 158, 11,0.5)]"
                    : "border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {filteredProducts.map((product) => {
            const promo = hasPromo(product);
            const off = discountPercent(product);
            return (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#12141A]/90 p-3.5 transition hover:border-[#F59E0B]/60"
              >
                <div className="min-w-0 flex-1">
                  {promo && off > 0 && (
                    <span className="mb-1 inline-block rounded bg-[#D97706] px-2 py-0.5 text-[10px] font-black text-white">
                      -{off}% OFF
                    </span>
                  )}
                  <h3 className="line-clamp-1 text-sm font-bold text-white sm:text-base">{product.name}</h3>
                  <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">{(product.description || "").replace(/\u00e2\u20ac\u00a2|â€¢/g, "•").replace(/Autom\?tico/gi, "Automático").replace(/\?/g, "•")}</p>
                  <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-base font-black text-[#FBBF24]">{formatBRL(effectivePriceCents(product))}</span>
                    {promo && <span className="text-xs text-slate-500 line-through">{formatBRL(product.price_cents)}</span>}
                  </div>
                </div>

                <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
                  <img src={resolveProductImage(product.image_url, product.name)} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <button
                    type="button"
                    onClick={() => addToCart(product)}
                    className="absolute bottom-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#F59E0B] text-slate-950 shadow-lg transition hover:scale-110"
                    aria-label={`Adicionar ${product.name}`}
                  >
                    <Plus className="h-4 w-4 stroke-[3]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      
        <section className="mt-10 rounded-3xl border border-zinc-800 bg-gradient-to-br from-[#141720] to-[#0D0F14] p-6">
          <div className="mb-5">
            <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">Por que comprar na Carbon Motors</span>
            <h2 className="mt-1 text-xl font-black text-white">Transparência total em cada negociação</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
              <p className="text-sm font-black text-amber-400">01. Perícia Cautelar Completa</p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">Todos os veículos passam por vistoria estrutural, histórico de leilão e procedência documental antes de entrar no pátio.</p>
            </div>
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
              <p className="text-sm font-black text-amber-400">02. Melhor Avaliação do Usado</p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">Avaliamos seu carro ou moto na hora com base real de mercado, inclusive com financiamento em aberto.</p>
            </div>
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
              <p className="text-sm font-black text-amber-400">03. Financiamento Multi-Bancos</p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">Taxas competitivas nos principais bancos parceiros com entrada facilitada no cartão ou via usado na troca.</p>
            </div>
          </div>
        </section>
      
        <section className="mt-10 rounded-3xl border border-zinc-800 bg-gradient-to-br from-[#141720] to-[#0D0F14] p-6">
          <div className="mb-5">
            <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">Garantia Carbon Motors</span>
            <h2 className="mt-1 text-xl font-black text-white">Compra segura do início à entrega das chaves</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
              <p className="text-sm font-black text-amber-400">01. Vistoria Cautelar 360°</p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">Checagem rigorosa de estrutura, pintura, quilometragem real e histórico documental sem passagem por leilão.</p>
            </div>
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
              <p className="text-sm font-black text-amber-400">02. Troca Justa na Hora</p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">Recebemos seu carro ou moto como parte do pagamento com avaliação transparente e quitação imediata.</p>
            </div>
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
              <p className="text-sm font-black text-amber-400">03. Financiamento Facilitado</p>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">Simulação rápida nos principais bancos com entrada parcelada em até 18x no cartão de crédito.</p>
            </div>
          </div>
        </section>

        <footer className="mt-8 border-t border-zinc-800/80 pt-6 pb-4 text-center text-xs text-zinc-500">
          <p className="font-bold text-zinc-300">CARBON MOTORS • Seminovos Selecionados &amp; Consultoria Automotiva</p>
          <p className="mt-1">Papanduva — SC • Atendimento Segunda a Sexta 08h às 18h30 | Sábado 08h às 13h</p>
        </footer>
      </main>

      {totalItems > 0 && (
        <div className="fixed bottom-4 left-1/2 z-40 w-full max-w-lg -translate-x-1/2 px-4">
          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="flex w-full items-center justify-between rounded-2xl border border-amber-500/50 bg-gradient-to-r from-[#F59E0B] to-[#F59E0B] px-5 py-4 text-slate-950 shadow-[0_0_30px_rgba(245, 158, 11,0.65)] transition hover:scale-[1.01]"
          >
            <div className="flex items-center gap-2.5">
              <ShoppingBag className="h-5 w-5 stroke-[2.5]" />
              <span className="rounded-full bg-slate-950/20 px-2.5 py-0.5 text-xs font-black">{totalItems}</span>
              <span className="text-sm font-black uppercase">Agendar Test-Drive / Proposta</span>
            </div>
            <span className="text-base font-black">{formatBRL(totalValue)}</span>
          </button>
        </div>
      )}

      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/80" onClick={(e) => { if (e.target === e.currentTarget) setCheckoutOpen(false); }}>
          <div
            className="flex h-full w-full max-w-md flex-col justify-between border-l border-zinc-800 bg-[#0F1115] p-5 text-zinc-100 shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
                <h3 className="text-base font-black text-white">Proposta &amp; Test-Drive — {cleanStr(unit?.name)}</h3>
                <button type="button" onClick={() => setCheckoutOpen(false)} className="rounded-lg border border-zinc-700 px-2.5 py-1 text-xs font-bold text-zinc-300 hover:border-amber-500">
                  Fechar ✕
                </button>
              </div>

              <div className="mt-4 max-h-52 space-y-2 overflow-y-auto pr-1">
                {cart.map((line) => (
                  <div key={line.product.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/80 p-2.5">
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-xs font-bold text-white">{line.product.name}</p>
                      <p className="text-xs font-semibold text-amber-400">{formatBRL(effectivePriceCents(line.product) * line.quantity)}</p>
                    </div>
                    <button type="button" onClick={() => changeQty(line.product.id, -1)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-700 text-sm font-bold">
                      <Trash2 className="h-3.5 w-3.5 text-rose-400" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-3 border-t border-zinc-800 pt-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-zinc-300">Seu Nome</label>
                  <input type="text" ref={nameRef} defaultValue="" placeholder="Ex: João Silva" className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-zinc-300">Veículo na troca ou cidade *</label>
                  <input type="text" ref={tradeRef} defaultValue="" placeholder="Ex: Tenho Onix 2020 na troca / Papanduva" autoComplete="off" className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-white" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-zinc-300">Condição Pretendida</label>
                  <div className="grid grid-cols-2 gap-2">
                    {(["À Vista / Pix", "Financiamento 60x", "Usado na Troca", "Consórcio"] as const).map((pm) => (
                      <button
                        key={pm}
                        type="button"
                        onClick={() => setPayment(pm)}
                        className={`rounded-xl border py-2 text-xs font-bold ${
                          payment === pm ? "border-amber-500 bg-amber-500/20 text-white" : "border-zinc-800 bg-zinc-900 text-zinc-400"
                        }`}
                      >
                        {pm}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-3">
              <div className="mb-3 flex items-center justify-between text-base font-black">
                <span>Valor Total:</span>
                <span className="text-amber-400">{formatBRL(totalValue)}</span>
              </div>
              <button
                type="button"
                
                onClick={sendOrder}
                className="w-full rounded-xl bg-amber-500 py-3.5 text-sm font-black uppercase text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.4)] disabled:opacity-40"
              >
                Enviar Proposta no WhatsApp →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}