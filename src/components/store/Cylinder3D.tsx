import { useEffect, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Gauge, Plus, ShieldCheck } from "lucide-react";
import { resolveProductImage } from "@/lib/product-images";
import { discountPercent, effectivePriceCents, formatBRL, hasPromo, type Product } from "@/lib/store";

interface Cylinder3DProps {
  products: Product[];
  onAdd: (product: Product) => void;
}

const cleanSpecs = (s?: string | null) =>
  (s || "")
    .replace(/\u00e2\u20ac\u00a2|â€¢/g, "•")
    .replace(/Autom\?tico/gi, "Automático")
    .replace(/\?/g, "•");

export function Cylinder3D({ products, onAdd }: Cylinder3DProps) {
  const items = products.slice(0, 6);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % items.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  if (items.length === 0) return null;

  const prev = () => setActive((i) => (i - 1 + items.length) % items.length);
  const next = () => setActive((i) => (i + 1) % items.length);
  const prevIdx = (active - 1 + items.length) % items.length;
  const nextIdx = (active + 1) % items.length;
  const current = items[active];
  const finalCents = effectivePriceCents(current);
  const promo = hasPromo(current);
  const off = discountPercent(current);
  const parcela = Math.round((finalCents * 0.7) / 48);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative my-6 overflow-hidden rounded-3xl border border-amber-500/25 bg-gradient-to-br from-[#161922] via-[#101218] to-[#0A0B0E] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.8)] sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-amber-400">
            <Gauge className="h-3.5 w-3.5 animate-pulse" /> Showroom Interativo • Destaques
          </span>
          <h2 className="mt-1.5 text-xl font-black tracking-tight text-white sm:text-2xl">
            Veículos em <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Exposição</span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="mr-1 rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-extrabold text-zinc-400">
            0{active + 1} / 0{items.length}
          </span>
          <button type="button" onClick={prev} className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:scale-105 hover:border-amber-500 hover:text-amber-400 active:scale-95">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button type="button" onClick={next} className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:scale-105 hover:border-amber-500 hover:text-amber-400 active:scale-95">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
        {items.length > 2 && (
          <button type="button" onClick={prev} className="group hidden -rotate-1 scale-95 overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3 text-left opacity-55 transition-all duration-300 hover:rotate-0 hover:scale-100 hover:border-amber-500/40 hover:opacity-100 lg:col-span-3 lg:block">
            <div className="h-28 w-full overflow-hidden rounded-xl bg-zinc-950">
              <img src={resolveProductImage(items[prevIdx].image_url, items[prevIdx].name)} alt={items[prevIdx].name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
            </div>
            <p className="mt-2.5 truncate text-xs font-bold text-zinc-200">{items[prevIdx].name}</p>
            <p className="text-xs font-black text-amber-400">{formatBRL(effectivePriceCents(items[prevIdx]))}</p>
          </button>
        )}

        <div className={`group relative overflow-hidden rounded-2xl border border-amber-500/45 bg-[#151822] shadow-[0_0_45px_rgba(245,158,11,0.16)] transition-all duration-300 ${items.length > 2 ? "lg:col-span-6" : "lg:col-span-12"}`}>
          <div className="relative h-56 w-full overflow-hidden bg-zinc-950 sm:h-64">
            <img key={current.id} src={resolveProductImage(current.image_url, current.name)} alt={current.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#151822] via-transparent to-black/25" />
            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-950/90 px-2.5 py-1 text-[11px] font-bold text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> Laudo 100% Aprovado
              </span>
              {promo && off > 0 && (
                <span className="rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-black text-zinc-950 shadow">-{off}% FEIRÃO</span>
              )}
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-white sm:text-xl">{current.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                  <Calendar className="h-3.5 w-3.5 text-amber-400" />
                  <span>{cleanSpecs(current.description)}</span>
                </p>
              </div>
              <div className="text-right">
                {promo && <p className="text-xs text-zinc-500 line-through">{formatBRL(current.price_cents)}</p>}
                <p className="text-xl font-black text-amber-400 sm:text-2xl">{formatBRL(finalCents)}</p>
                <p className="text-[11px] font-semibold text-zinc-400">ou 30% ent. + 48x <span className="text-zinc-200">{formatBRL(parcela)}</span></p>
              </div>
            </div>

            <div className="mt-4 border-t border-zinc-800 pt-4">
              <button type="button" onClick={() => onAdd(current)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-600 px-4 py-3 text-xs font-black uppercase text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.3)] transition hover:brightness-110 active:scale-95">
                <Plus className="h-4 w-4 stroke-[3]" /> Enviar Proposta / Test-Drive
              </button>
            </div>
          </div>
        </div>

        {items.length > 2 && (
          <button type="button" onClick={next} className="group hidden rotate-1 scale-95 overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3 text-left opacity-55 transition-all duration-300 hover:rotate-0 hover:scale-100 hover:border-amber-500/40 hover:opacity-100 lg:col-span-3 lg:block">
            <div className="h-28 w-full overflow-hidden rounded-xl bg-zinc-950">
              <img src={resolveProductImage(items[nextIdx].image_url, items[nextIdx].name)} alt={items[nextIdx].name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
            </div>
            <p className="mt-2.5 truncate text-xs font-bold text-zinc-200">{items[nextIdx].name}</p>
            <p className="text-xs font-black text-amber-400">{formatBRL(effectivePriceCents(items[nextIdx]))}</p>
          </button>
        )}
      </div>

      <div className="mt-4 flex justify-center gap-1.5">
        {items.map((item, idx) => (
          <button key={item.id} type="button" onClick={() => setActive(idx)} className={`h-1.5 rounded-full transition-all duration-300 ${idx === active ? "w-8 bg-amber-500 shadow-[0_0_10px_#f59e0b]" : "w-2 bg-zinc-700 hover:bg-zinc-500"}`} />
        ))}
      </div>
    </section>
  );
}
