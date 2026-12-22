import { Calendar, Plus, ShieldCheck } from "lucide-react";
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
  const featured = products.slice(0, 3);
  if (featured.length === 0) return null;

  return (
    <section className="my-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">
            Seleção Premium
          </span>
          <h2 className="text-lg font-black text-white sm:text-xl">Destaques do Pátio</h2>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-bold text-emerald-400">
          Laudo Cautelar Aprovado
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {featured.map((car) => {
          const finalCents = effectivePriceCents(car);
          const promo = hasPromo(car);
          const off = discountPercent(car);
          const parcela = Math.round((finalCents * 0.7) / 48);

          return (
            <div
              key={car.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800 bg-[#12141B] shadow-lg transition hover:border-amber-500/60"
            >
              <div>
                <div className="relative h-48 w-full overflow-hidden bg-zinc-950">
                  <img
                    src={resolveProductImage(car.image_url, car.name)}
                    alt={car.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12141B] via-transparent to-transparent" />
                  {promo && off > 0 ? (
                    <span className="absolute left-3 top-3 rounded-md bg-amber-500 px-2.5 py-0.5 text-[10px] font-black text-zinc-950">
                      -{off}% OFERTA
                    </span>
                  ) : (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-zinc-950/80 px-2 py-0.5 text-[10px] font-bold text-emerald-400 backdrop-blur">
                      <ShieldCheck className="h-3 w-3" /> Periciado
                    </span>
                  )}
                </div>

                <div className="p-4">
                  <h3 className="line-clamp-1 text-base font-black text-white">{car.name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                    <span className="line-clamp-1">{cleanSpecs(car.description)}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-zinc-800/80 px-4 py-3">
                <div>
                  <p className="text-[11px] text-zinc-400">
                    ou 48x <span className="font-bold text-zinc-200">{formatBRL(parcela)}</span>
                  </p>
                  <p className="text-lg font-black text-amber-400">{formatBRL(finalCents)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onAdd(car)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-black uppercase text-zinc-950 transition hover:brightness-105"
                >
                  <Plus className="h-4 w-4 stroke-[3]" /> Proposta
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
