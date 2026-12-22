import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { discountPercent, effectivePriceCents, formatBRL, hasPromo, type Product } from "@/lib/store";
import { resolveProductImage } from "@/lib/product-images";

interface Cylinder3DProps {
  products: Product[];
  onAdd: (product: Product) => void;
}


const resolveCarImage = (name: string, url?: string | null) => {
  if (url && (url.startsWith("data:image") || url.startsWith("http"))) return url;
  const n = name.toLowerCase();
  if (n.includes("corolla")) return "https://unsplash.com";
  if (n.includes("compass") || n.includes("jeep")) return "https://unsplash.com";
  if (n.includes("nivus") || n.includes("vw") || n.includes("t-cross")) return "https://unsplash.com";
  if (n.includes("civic") || n.includes("honda")) return "https://unsplash.com";
  if (n.includes("s10") || n.includes("hilux") || n.includes("ranger")) return "https://unsplash.com";
  return "https://unsplash.com";
};

export function Cylinder3D({ products, onAdd }: Cylinder3DProps) {
  // Garante pelo menos 10 cards no anel para fechar o cilindro 360° sem espaços vazios
  const items =
    products.length >= 8
      ? products.slice(0, 10)
      : [...products, ...products, ...products].slice(0, 10);

  const [angle, setAngle] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = Math.max(items.length, 1);
  const step = 360 / count;
  const radius = 235;

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const timer = setInterval(() => {
      setAngle((prev) => prev - 0.3);
    }, 20);
    return () => clearInterval(timer);
  }, [paused, items.length]);

  if (products.length === 0) return null;

  return (
    <div
      className="relative my-8 overflow-hidden rounded-3xl border border-[#F97316]/35 bg-[#080E17]/90 px-4 py-8 shadow-[0_0_40px_rgba(0,165,181,0.15)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setTimeout(() => setPaused(false), 2500)}
    >
      {/* Luzes ambientais turquesa e rubi */}
      <div className="pointer-events-none absolute -top-20 left-1/2 h-56 w-96 -translate-x-1/2 transform-gpu rounded-full bg-[#F97316]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/2 h-48 w-80 -translate-x-1/2 transform-gpu rounded-full bg-[#D97706]/15 blur-3xl" />

      <div className="relative z-10 mb-2 flex items-center justify-between px-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D97706]/50 bg-[#D97706]/15 px-3 py-0.5 text-[11px] font-black uppercase tracking-widest text-[#FF4D64]">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[#D97706]" />
            SHOWROOM INTERATIVO 360°
          </span>
          <h2 className="mt-1 text-xl font-black tracking-tight text-white sm:text-2xl">
            Destaques da Semana <span className="text-[#F97316]">Carbon Motors</span>
          </h2>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            aria-label="Girar esquerda"
            onClick={() => setAngle((a) => a + step)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F97316]/40 bg-[#F97316]/10 text-[#F97316] transition hover:bg-[#F97316] hover:text-slate-950"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Girar direita"
            onClick={() => setAngle((a) => a - step)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F97316]/40 bg-[#F97316]/10 text-[#F97316] transition hover:bg-[#F97316] hover:text-slate-950"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Palco 3D com visão contínua de 360 graus */}
      <div className="relative mx-auto flex h-[315px] w-full items-start justify-center pt-1" style={{ perspective: "2200px" }}>
        <div
          className="relative h-[290px] w-[142px]"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(-7deg) rotateY(${angle}deg)`,
          }}
        >
          {items.map((product, idx) => {
            const itemAngle = idx * step;
            // Calcula o quão de frente ou de costas o card está para ajustar profundidade visual suave
            const rad = ((itemAngle + angle) * Math.PI) / 180;
            const depth = Math.cos(rad); // 1 = bem na frente, -1 = bem atrás
            const isFront = depth > -0.15;

            const promo = hasPromo(product);
            const off = discountPercent(product);

            return (
              <div
                key={`${product.id}-${idx}`}
                className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#F97316]/60 bg-[#0C1524]/90 p-3 shadow-[0_0_25px_rgba(0,165,181,0.28)] backdrop-blur-md transition-opacity duration-150"
                style={{
                  transform: `rotateY(${itemAngle}deg) translateZ(${radius}px)`,
                  opacity: isFront ? 1 : 0.22,
                  pointerEvents: isFront ? "auto" : "none",
                }}
              >
                <div className="relative h-44 w-full overflow-hidden rounded-xl bg-slate-900">
                  {promo && off > 0 && (
                    <span className="absolute left-1.5 top-1.5 z-10 rounded-md bg-[#D97706] px-2 py-0.5 text-[10px] font-black text-white shadow-md">
                      -{off}% OFF
                    </span>
                  )}
                  <img
                    src={resolveCarImage(product.name, product.image_url)}
                    alt={product.name}
                    className={product.image_url?.startsWith("data:image") ? "h-full w-full object-cover" : "h-full w-full object-cover"}
                  />
                </div>

                <div className="mt-2">
                  <p className="line-clamp-2 text-xs font-bold leading-snug text-white">{product.name}</p>
                  <div className="mt-1.5 flex items-end justify-between gap-1">
                    <div>
                      {promo && (
                        <p className="text-[10px] text-slate-400 line-through">{formatBRL(product.price_cents)}</p>
                      )}
                      <p className="text-sm font-black text-[#F97316]">{formatBRL(effectivePriceCents(product))}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdd(product)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F97316] text-slate-950 shadow-[0_0_12px_rgba(0,165,181,0.7)] transition hover:scale-110"
                      aria-label={`Adicionar ${product.name}`}
                    >
                      <Plus className="h-4 w-4 stroke-[3]" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

