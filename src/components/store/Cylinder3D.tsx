import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Flame, Plus, ShieldCheck } from "lucide-react";
import { resolveProductImage } from "@/lib/product-images";
import { discountPercent, effectivePriceCents, formatBRL, hasPromo, type Product } from "@/lib/store";

interface Cylinder3DProps {
  products: Product[];
  onAdd: (product: Product) => void;
}

const cleanSpecs = (s?: string | null) =>
  (s || "").replace(/\u00e2\u20ac\u00a2|â€¢/g, "•").replace(/Autom\?tico/gi, "Automático").replace(/\?/g, "•");

export function Cylinder3D({ products, onAdd }: Cylinder3DProps) {
  const items = products.slice(0, 6);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = setInterval(() => setActive((prev) => (prev + 1) % items.length), 3200);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  if (items.length === 0) return null;

  const prev = () => setActive((i) => (i - 1 + items.length) % items.length);
  const next = () => setActive((i) => (i + 1) % items.length);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setTilt({ x: -((e.clientY - rect.top) / rect.height - 0.5) * 12, y: ((e.clientX - rect.left) / rect.width - 0.5) * 16 });
  };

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
      onMouseLeave={() => { setPaused(false); setTilt({ x: 0, y: 0 }); }}
      className="relative my-6 overflow-hidden rounded-3xl border border-amber-500/35 bg-[#0C0E13] p-4 shadow-[0_0_80px_rgba(245,158,11,0.14)] sm:p-6"
    >
      <style>{`
        @keyframes sweepLight { 0% { transform: translateX(-140%) skewX(-22deg); } 55%, 100% { transform: translateX(260%) skewX(-22deg); } }
        @keyframes floatCar { 0%, 100% { transform: translateY(0px) scale(1.03); } 50% { transform: translateY(-6px) scale(1.07); } }
        @keyframes pulseGlow { 0%, 100% { opacity: 0.45; transform: scale(0.96); } 50% { opacity: 0.95; transform: scale(1.04); } }
      `}</style>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/20" style={{ animation: "pulseGlow 3.6s ease-in-out infinite" }} />

      <div className="relative z-10 mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-amber-300">
            <Flame className="h-3.5 w-3.5 animate-bounce text-amber-400" /> Showroom 3D • Ofertas Quentes
          </span>
          <h2 className="mt-1.5 text-xl font-black tracking-tight text-white sm:text-2xl">
            Veículos em <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">Exposição</span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-1 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2.5 py-1 text-xs font-extrabold text-amber-400">0{active + 1} / 0{items.length}</span>
          <button type="button" onClick={prev} className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:scale-110 hover:border-amber-400 hover:text-amber-400"><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" onClick={next} className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 text-zinc-200 transition hover:scale-110 hover:border-amber-400 hover:text-amber-400"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 items-center gap-4 lg:grid-cols-12" style={{ perspective: "1200px" }}>
        {items.length > 2 && (
          <button type="button" onClick={prev} className="group hidden overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/75 p-3 text-left opacity-65 transition-all duration-500 hover:opacity-100 lg:col-span-3 lg:block" style={{ transform: "rotateY(18deg) scale(0.92)" }}>
            <div className="h-32 w-full overflow-hidden rounded-xl bg-zinc-950"><img src={resolveProductImage(items[prevIdx].image_url, items[prevIdx].name)} alt={items[prevIdx].name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /></div>
            <p className="mt-2.5 truncate text-xs font-bold text-zinc-200">{items[prevIdx].name}</p>
            <p className="text-xs font-black text-amber-400">{formatBRL(effectivePriceCents(items[prevIdx]))}</p>
          </button>
        )}

        <div ref={cardRef} onMouseMove={handleMouseMove} onMouseLeave={() => setTilt({ x: 0, y: 0 })} className={`relative overflow-hidden rounded-2xl border-2 border-amber-500/60 bg-gradient-to-b from-[#1A1E2B] to-[#11131A] shadow-[0_20px_60px_rgba(245,158,11,0.22)] transition-transform duration-200 ease-out ${items.length > 2 ? "lg:col-span-6" : "lg:col-span-12"}`} style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`, transformStyle: "preserve-3d" }}>
          <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-28 bg-gradient-to-r from-transparent via-white/15 to-transparent" style={{ animation: "sweepLight 3.5s ease-in-out infinite" }} />
          <div className="relative h-56 w-full overflow-hidden bg-zinc-950 sm:h-64">
            <img key={current.id} src={resolveProductImage(current.image_url, current.name)} alt={current.name} className="h-full w-full object-cover" style={{ animation: "floatCar 5s ease-in-out infinite" }} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#11131A] via-transparent to-black/20" />
            <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-lg bg-zinc-950/90 px-2.5 py-1 text-[11px] font-bold text-emerald-400"><ShieldCheck className="h-3.5 w-3.5" /> Laudo 100% Aprovado</span>
              {promo && off > 0 && <span className="animate-pulse rounded-lg bg-amber-500 px-2.5 py-1 text-[11px] font-black text-zinc-950">-{off}% FEIRÃO</span>}
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-white sm:text-xl">{current.name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400"><Calendar className="h-3.5 w-3.5 text-amber-400" /><span>{cleanSpecs(current.description)}</span></p>
              </div>
              <div className="text-right">
                {promo && <p className="text-xs text-zinc-500 line-through">{formatBRL(current.price_cents)}</p>}
                <p className="text-xl font-black text-amber-400 sm:text-2xl">{formatBRL(finalCents)}</p>
                <p className="text-[11px] font-semibold text-zinc-400">ou 30% ent. + 48x <span className="text-zinc-200">{formatBRL(parcela)}</span></p>
              </div>
            </div>
            <div className="mt-4 border-t border-zinc-800 pt-4">
              <button type="button" onClick={() => onAdd(current)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 px-4 py-3 text-xs font-black uppercase text-zinc-950 shadow-[0_0_25px_rgba(245,158,11,0.45)] transition hover:scale-[1.02] hover:brightness-110">
                <Plus className="h-4 w-4 stroke-[3]" /> Enviar Proposta / Test-Drive
              </button>
            </div>
          </div>
        </div>

        {items.length > 2 && (
          <button type="button" onClick={next} className="group hidden overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/75 p-3 text-left opacity-65 transition-all duration-500 hover:opacity-100 lg:col-span-3 lg:block" style={{ transform: "rotateY(-18deg) scale(0.92)" }}>
            <div className="h-32 w-full overflow-hidden rounded-xl bg-zinc-950"><img src={resolveProductImage(items[nextIdx].image_url, items[nextIdx].name)} alt={items[nextIdx].name} className="h-full w-full object-cover transition duration-500 group-hover:scale-110" /></div>
            <p className="mt-2.5 truncate text-xs font-bold text-zinc-200">{items[nextIdx].name}</p>
            <p className="text-xs font-black text-amber-400">{formatBRL(effectivePriceCents(items[nextIdx]))}</p>
          </button>
        )}
      </div>

      <div className="mt-4 flex justify-center gap-1.5">
        {items.map((item, idx) => (
          <button key={item.id} type="button" onClick={() => setActive(idx)} className={`h-2 rounded-full transition-all duration-300 ${idx === active ? "w-9 bg-amber-400 shadow-[0_0_12px_#fbbf24]" : "w-2 bg-zinc-700 hover:bg-zinc-500"}`} />
        ))}
      </div>
    </section>
  );
}
