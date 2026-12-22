import { useMemo, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { FileText, MapPin, MessageCircle, Plus, Search, ShoppingBag, Sparkles, Trash2 } from "lucide-react";

import { BrandCross } from "@/components/store/BrandCross";
import { resolveProductImage } from "@/lib/product-images";
import { Cylinder3D } from "@/components/store/Cylinder3D";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  buildOrderMessage,
  cartCount,
  cartTotalCents,
  discountPercent,
  effectivePriceCents,
  formatBRL,
  hasPromo,
  PAYMENT_METHODS,
  whatsappUrl,
  type CartLine,
  type PaymentMethod,
  type Product,
} from "@/lib/store";
import { storefrontQuery } from "@/lib/store-queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(storefrontQuery),
  component: FarmaHome,
});

const cleanStr = (s?: string | null) => (s || "").replace(/\u00c3\u00a1/g, "?").replace(/\u00c3\u00a0/g, "?").replace(/\u00c3\u00a2/g, "?").replace(/\u00c3\u00a3/g, "?").replace(/\u00c3\u00a9/g, "?").replace(/\u00c3\u00aa/g, "?").replace(/\u00c3\u00ad/g, "?").replace(/\u00c3\u00b3/g, "?").replace(/\u00c3\u00b4/g, "?").replace(/\u00c3\u00b5/g, "?").replace(/\u00c3\u00ba/g, "?").replace(/\u00c3\u00a7/g, "?").replace(/\u00e2\u20ac\u201d/g, "?").replace(/\u00e2\u20ac\u201c/g, "?");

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
  const [customerName, setCustomerName] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("Pix");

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
    if (!unit || cart.length === 0 || !address.trim()) return;
    const msg = buildOrderMessage({ unitName: unit.name, lines: cart, customerName, address, payment });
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
      <div className="pointer-events-none absolute left-1/2 top-0 h-[340px] w-[680px] -translate-x-1/2 transform-gpu rounded-full bg-[#F59E0B]/15 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-[520px] h-[300px] w-[420px] transform-gpu rounded-full bg-[#D97706]/10 blur-3xl" />

      <header className="relative z-10 border-b border-[#F59E0B]/25 bg-[#0F1115]/90 backdrop-blur-md">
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

        <div className="w-full overflow-hidden border-t border-[#F59E0B]/30 bg-[#090A0D] py-2">
          <div className="flex w-max animate-[marquee_26s_linear_infinite] whitespace-nowrap text-xs font-bold tracking-wider text-[#FBBF24]">
            <span className="mx-4">🚗 VEÍCULOS PERICIADOS COM LAUDO  •  💳 FINANCIAMENTO EM ATÉ 60X  •  🔄 ACEITAMOS SEU USADO NA TROCA  •  ⚡ APROVAÇÃO RÁPIDA  •  </span>
            <span className="mx-4">🚗 VEÍCULOS PERICIADOS COM LAUDO  •  💳 FINANCIAMENTO EM ATÉ 60X  •  🔄 ACEITAMOS SEU USADO NA TROCA  •  ⚡ APROVAÇÃO RÁPIDA  •  </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-4 pt-6">
        {data.units.length > 0 && (
          <div className="mb-5 rounded-2xl border border-[#F59E0B]/30 bg-[#12141A]/90 p-4 backdrop-blur-md">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FBBF24]">
                <MapPin className="h-4 w-4 text-[#D97706]" />
                Escolha a Loja / Pátio:
              </span>
              {unit && <span className="text-xs font-medium text-slate-400">{(unit.hours || "").replace(/P\?tio/g, "Pátio").replace(/S\?b/g, "Sáb").replace(/\?s /g, "às ").replace(/ \? /g, " — ")}</span>}
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {data.units.map((u) => {
                const active = u.id === unit?.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUnitId(u.id)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                      active
                        ? "border-[#F59E0B] bg-[#F59E0B]/20 text-white shadow-[0_0_20px_rgba(245, 158, 11,0.3)]"
                        : "border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold">{(u.name || "").replace(/P\?tio/g, "Pátio").replace(/S\?b/g, "Sáb").replace(/\?s /g, "às ").replace(/ \? /g, " — ")}</p>
                      <p className="text-[11px] text-slate-400">{(u.hours || "").replace(/P\?tio/g, "Pátio").replace(/S\?b/g, "Sáb").replace(/\?s /g, "às ").replace(/ \? /g, " — ")}</p>
                    </div>
                    <span className={`h-2.5 w-2.5 rounded-full ${u.is_open ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-rose-500"}`} />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <Cylinder3D products={cylinderItems} onAdd={addToCart} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <a
            href={rxLink || "#"}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-2xl border-2 border-[#F59E0B] bg-gradient-to-r from-[#F59E0B] to-[#F59E0B] py-3 px-4 text-zinc-950 shadow-[0_0_25px_rgba(245, 158, 11,0.45)] transition hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/15">
                <FileText className="h-6 w-6 text-slate-950" />
              </div>
              <div>
                <p className="text-sm font-black uppercase tracking-wide sm:text-base">AVALIAR USADO NA TROCA</p>
                <p className="text-xs font-semibold text-slate-900">Envie fotos e ano do seu carro</p>
              </div>
            </div>
            <Sparkles className="h-5 w-5" />
          </a>

          <a
            href={consultLink || "#"}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-2xl border-2 border-[#F59E0B] bg-gradient-to-r from-[#18181B] to-[#D97706] py-3 px-4 text-white shadow-[0_0_25px_rgba(245, 158, 11,0.45)] transition hover:scale-[1.01]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-black uppercase tracking-wide sm:text-base">SIMULAR FINANCIAMENTO</p>
                <p className="text-xs font-medium text-rose-100">Parcelas em até 60x • Aprovação rápida</p>
              </div>
            </div>
            <Sparkles className="h-5 w-5" />
          </a>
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
                  <img src={resolveProductImage(product.image_url, product.name)} alt={product.name} className="h-full w-full object-cover" />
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

      <Sheet open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <SheetContent className="border-slate-800 bg-[#0F1115] text-slate-100">
          <SheetHeader>
            <SheetTitle className="text-white">Proposta & Test-Drive — {unit?.name}</SheetTitle>
          </SheetHeader>
          <div className="mt-4 space-y-4">
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {cart.map((line) => (
                <div key={line.product.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-bold text-white">{line.product.name}</p>
                    <p className="text-xs font-semibold text-[#FBBF24]">{formatBRL(effectivePriceCents(line.product) * line.quantity)}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => changeQty(line.product.id, -1)} className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-700 text-sm font-bold">
                      {line.quantity === 1 ? <Trash2 className="h-3.5 w-3.5 text-rose-400" /> : "-"}
                    </button>
                    <span className="w-5 text-center text-xs font-bold">{line.quantity}</span>
                    <button type="button" onClick={() => changeQty(line.product.id, 1)} className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F59E0B] text-sm font-bold text-slate-950">
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-slate-800 pt-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Seu Nome</label>
                <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Ex: João Silva" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Veículo na troca ou observações *</label>
                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Ex: Tenho Onix 2020 na troca / Papanduva" className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">Forma de Pagamento</label>
                <div className="grid grid-cols-2 gap-2">
                  {PAYMENT_METHODS.map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      onClick={() => setPayment(pm)}
                      className={`rounded-xl border py-2 text-xs font-bold ${
                        payment === pm ? "border-[#F59E0B] bg-[#F59E0B]/20 text-white" : "border-slate-800 bg-slate-900 text-slate-400"
                      }`}
                    >
                      {pm}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-3">
              <div className="mb-3 flex items-center justify-between text-base font-black">
                <span>Total:</span>
                <span className="text-[#FBBF24]">{formatBRL(totalValue)}</span>
              </div>
              <button
                type="button"
                disabled={!address.trim()}
                onClick={sendOrder}
                className="w-full rounded-xl bg-[#F59E0B] py-3.5 text-sm font-black uppercase text-slate-950 shadow-[0_0_20px_rgba(245, 158, 11,0.5)] disabled:opacity-40"
              >
                Enviar Proposta no WhatsApp →
              </button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}





