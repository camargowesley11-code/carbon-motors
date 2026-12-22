import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Gauge, Plus, ShieldCheck } from "lucide-react";
import { resolveProductImage } from "@/lib/product-images";
import { discountPercent, effectivePriceCents, formatBRL, hasPromo, type Product } from "@/lib/store";

interface Cylinder3DProps {
  products: Product[];
  onAdd: (product: Product) => void;
}

export function Cylinder3D({ products, onAdd }: Cylinder3DProps) {
  const [angle, setAngle] = useState(0);
  const [paused, setPaused] = useState(false);

  const items = products.slice(0, 8);
  const count = Math.max(items.length, 1);
  const step = 360 / count;
  const radius = count <= 4 ? 235 : 300;

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const id = setInterval(() => setAngle((a) => a - 0.35), 25);
    return () => clearInterval(id);
  }, [paused, items.length]);

  if (items.length === 0) return null;

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative my-5 overflow-hidden rounded-3xl border border-amber-500/25 bg-gradient-to-b from-[#14161D] via-[#0E1015] to-[#0A0B0E] px-4 py-6 shadow-[0_20px_60px_rgba(0,0,0,0.75)]"
    >
      <div className="mb-4 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-amber-400">
              <Gauge className="h-3 w-3" /> Showroom 360°
            </span>
            <span className="text-[11px] font-semibold text-zinc-400">Estoque Selecionado</span>
          </div>
          <h2 className="mt-1 text-lg font-black tracking-tight text-white sm:text-xl">
            Destaques em <span className="text-amber-400">Exposição</span>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAngle((a) => a + step)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900/90 text-zinc-200 transition hover:border-amber-500 hover:text-amber-400"
            aria-label="Anterior"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setAngle((a) => a - step)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900/90 text-zinc-200 transition hover:border-amber-500 hover:text-amber-400"
            aria-label="Próximo"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative mx-auto flex h-[365px] pt-6 w-full items-center justify-center" style={{ perspective: "1100px" }}>
        <div
          className="relative h-[275px] w-[225px] transition-transform duration-300 ease-out"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateY(${angle}deg)`,
          }}
        >
          {items.map((product, i) => {
            const promo = hasPromo(product);
            const off = discountPercent(product);
            const finalCents = effectivePriceCents(product);
            const parcela60x = Math.round((finalCents * 0.7) / 48);

            return (
              <div
                key={product.id}
                className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-700/80 bg-[#151821] p-2.5 shadow-[0_12px_35px_rgba(0,0,0,0.85)]"
                style={{
                  transform: `rotateY(${i * step}deg) translateZ(${radius}px)`,
                  backfaceVisibility: "hidden",
                }}
              >
                <div className="relative h-32 w-full overflow-hidden rounded-xl bg-zinc-900">
                  <img
                    src={resolveProductImage(product.image_url, product.name)}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                  {promo && off > 0 ? (
                    <span className="absolute left-2 top-2 rounded-md bg-amber-500 px-2 py-0.5 text-[10px] font-black text-zinc-950 shadow">
                      -{off}% FEIRÃO
                    </span>
                  ) : (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-zinc-950/80 px-2 py-0.5 text-[10px] font-bold text-emerald-400 backdrop-blur">
                      <ShieldCheck className="h-3 w-3" /> Laudo OK
                    </span>
                  )}
                </div>

                <div className="mt-2 flex-1">
                  <h3 className="line-clamp-1 text-xs font-extrabold text-white">{product.name}</h3>
                  <p className="mt-0.5 line-clamp-1 text-[10px] text-zinc-400">{(product.description || "").replace(/\u00e2\u20ac\u00a2|â€¢/g, "•").replace(/Autom\?tico/gi, "Automático").replace(/\?/g, "•")}</p>
                </div>

                <div className="mt-1.5 flex items-end justify-between border-t border-zinc-800 pt-2">
                  <div>
                    <p className="text-[10px] font-semibold text-zinc-400">
                      ou 48x <span className="text-zinc-200">{formatBRL(parcela60x)}</span>
                    </p>
                    <p className="text-sm font-black text-amber-400">{formatBRL(finalCents)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAdd(product)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-zinc-950 shadow transition hover:scale-105"
                    aria-label={`Tenho interesse em ${product.name}`}
                  >
                    <Plus className="h-4 w-4 stroke-[3]" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
