import { useEffect, useMemo, useRef, useState } from "react";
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
  const [activeTab, setActiveTab] = useState<number>(0);
  const [selectedCar, setSelectedCar] = useState<Product | null>(null);
  const [heroSlide, setHeroSlide] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % 3);
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const els = document.querySelectorAll("[data-reveal]");
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("opacity-100", "translate-y-0");
            entry.target.classList.remove("opacity-0", "translate-y-6");
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);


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
    ? whatsappUrl(unit.whatsapp, `Olá! Gostaria de solicitar uma avaliação do meu veículo usado na troca na *${cleanStr(unit.name)}*.`)
    : null;
  const consultLink = unit
    ? whatsappUrl(unit.whatsapp, `Olá! Gostaria de simular financiamento em até 60x na *${cleanStr(unit.name)}*.`)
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
      
      <style>{`
        @keyframes btnShimmer {
          0% { transform: translateX(-150%) skewX(-25deg); }
          50%, 100% { transform: translateX(280%) skewX(-25deg); }
        }
        @keyframes hudPulse {
          0%, 100% { opacity: 0.35; }
          50% { opacity: 0.9; }
        }
      `}</style>

      {/* Hero Full-Width Cinemático estilo Renault */}
      <section className="relative h-[440px] w-full overflow-hidden border-b border-zinc-800 bg-[#090A0D] sm:h-[520px]">
        <style>{`
          @keyframes heroKenBurns {
            0% { transform: scale(1) translate3d(0, 0, 0); }
            100% { transform: scale(1.12) translate3d(-2%, -1%, 0); }
          }
        `}</style>

        {[
          {
            img: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=85",
            tag: "SHOWROOM DIGITAL • PAPANDUVA & REGIÃO",
            title: "DIRIJA O SEU PRÓXIMO SEMINOVO COM TOTAL SEGURANÇA",
            sub: "Estoque selecionado com laudo cautelar 100% aprovado, garantia de motor e câmbio e aprovação de crédito na hora.",
          },
          {
            img: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1000&q=80",
            tag: "CONDIÇÕES EXCLUSIVAS • FINANCIAMENTO 60X",
            title: "AS MELHORES TAXAS E SEU USADO VALE COMO ENTRADA",
            sub: "Avaliação transparente baseada no mercado real com troco na troca e quitação imediata do seu financiamento atual.",
          },
          {
            img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80",
            tag: "QUALIDADE COMPROVADA • PERÍCIA 360°",
            title: "PROCEDÊNCIA GARANTIDA EM CADA DETALHE",
            sub: "Veículos revisados, higienizados e prontos para entrega imediata nas unidades Centro e Pátio BR-116.",
          },
        ].map((slide, i) => (
          <div
            key={slide.tag}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              heroSlide === i ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <img
              src={slide.img}
              alt={slide.title}
              style={heroSlide === i ? { animation: "heroKenBurns 9s ease-out forwards" } : undefined}
              className="h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#090A0D] via-[#090A0D]/75 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090A0D] via-transparent to-black/40" />

            <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-center px-4">
              <span className="w-fit rounded-full border border-amber-500/45 bg-amber-500/15 px-3.5 py-1 text-[11px] font-black uppercase tracking-widest text-amber-300">
                {slide.tag}
              </span>
              <h1 className="mt-3 max-w-2xl text-3xl font-black uppercase leading-tight tracking-tight text-white sm:text-5xl">
                {slide.title}
              </h1>
              <p className="mt-3 max-w-xl text-xs leading-relaxed text-zinc-300 sm:text-sm">
                {slide.sub}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="#vitrine-destaques"
                  className="rounded-xl bg-amber-500 px-6 py-3 text-xs font-black uppercase tracking-wider text-zinc-950 shadow-[0_0_25px_rgba(245,158,11,0.45)] transition hover:brightness-110"
                >
                  Explorar Veículos
                </a>
                <a
                  href={rxLink || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-xl border border-white/25 bg-zinc-950/60 px-6 py-3 text-xs font-black uppercase tracking-wider text-white transition hover:border-amber-400 hover:text-amber-400"
                >
                  Avaliar Meu Usado
                </a>
              </div>
            </div>
          </div>
        ))}

        {/* Controles e indicadores do Hero estilo Renault */}
        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setHeroSlide(i)}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                heroSlide === i ? "w-10 bg-amber-400 shadow-[0_0_10px_#fbbf24]" : "w-3 bg-white/35 hover:bg-white/70"
              }`}
              aria-label={`Banner ${i + 1}`}
            />
          ))}
        </div>
      </section>

      <main className="relative z-10 mx-auto max-w-5xl px-4 pt-6">
        <section data-reveal className="mb-6 overflow-hidden rounded-3xl opacity-0 translate-y-6 transition-all duration-700 ease-out border border-amber-500/30 bg-gradient-to-r from-[#161923] via-[#11131A] to-[#0D0F14] p-5 shadow-xl sm:p-7">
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
              <div className="stat-card-live rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3 text-center cursor-default">
                <p className="text-lg font-black text-amber-400">+480</p>
                <p className="text-[11px] text-zinc-400">Carros Entregues</p>
              </div>
              <div className="stat-card-live rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3 text-center cursor-default">
                <p className="text-lg font-black text-emerald-400">100%</p>
                <p className="text-[11px] text-zinc-400">Laudo Cautelar</p>
              </div>
              <div className="stat-card-live rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3 text-center cursor-default">
                <p className="text-lg font-black text-amber-400">Até 60x</p>
                <p className="text-[11px] text-zinc-400">Parcelamento</p>
              </div>
              <div className="stat-card-live rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3 text-center cursor-default">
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
              {data.units.filter((u, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === u.name.trim().toLowerCase()) === i).map((u) => {
                const active = u.id === unit?.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setSelectedUnitId(u.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold transition ${
                      active
                        ? "btn-futuristic bg-amber-500 text-zinc-950"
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
            {data.categories.filter((c, i, arr) => arr.findIndex((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase()) === i).map((cat) => (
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
                <div onClick={() => setSelectedCar(product)} className="min-w-0 flex-1 cursor-pointer">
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
                  <img onClick={() => setSelectedCar(product)} src={resolveProductImage(product.image_url, product.name)} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110 cursor-pointer" />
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
      
        
      
        <section data-reveal className="mt-10 rounded-3xl border border-amber-500/25 bg-gradient-to-br from-[#151822] via-[#101218] to-[#0A0B0E] p-6 shadow-[0_20px_50px_rgba(0,0,0,0.6)] opacity-0 translate-y-6 transition-all duration-700">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 pb-4">
            <div>
              <span className="inline-block rounded-full border border-amber-500/35 bg-amber-500/10 px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-amber-400">
                Garantia Carbon Motors
              </span>
              <h2 className="mt-1.5 text-xl font-black text-white sm:text-2xl">Compra segura do início à entrega das chaves</h2>
            </div>
            <span className="text-xs font-bold text-emerald-400">✓ 100% Periciado e Revisado</span>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="stat-card-live group rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-sm font-black text-amber-400 transition group-hover:bg-amber-500 group-hover:text-zinc-950">01</div>
              <p className="text-base font-black text-white group-hover:text-amber-400 transition">Vistoria Cautelar 360°</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">Checagem rigorosa de estrutura, pintura, quilometragem real e histórico documental sem passagem por leilão.</p>
            </div>
            <div className="stat-card-live group rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-sm font-black text-amber-400 transition group-hover:bg-amber-500 group-hover:text-zinc-950">02</div>
              <p className="text-base font-black text-white group-hover:text-amber-400 transition">Troca Justa na Hora</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">Recebemos seu carro ou moto como parte do pagamento com avaliação transparente e quitação imediata.</p>
            </div>
            <div className="stat-card-live group rounded-2xl border border-zinc-800 bg-zinc-900/75 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-sm font-black text-amber-400 transition group-hover:bg-amber-500 group-hover:text-zinc-950">03</div>
              <p className="text-base font-black text-white group-hover:text-amber-400 transition">Financiamento Facilitado</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">Simulação rápida nos principais bancos com entrada parcelada em até 18x no cartão de crédito.</p>
            </div>
          </div>
        </section>

        
      
        {/* Seção Editorial com Abas Interativas estilo Renault */}
        <section data-reveal className="mt-12 overflow-hidden rounded-3xl opacity-0 translate-y-6 transition-all duration-700 ease-out border border-zinc-800 bg-[#111319] p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-800 pb-4">
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">Padrão Carbon Motors</span>
              <h2 className="mt-1 text-2xl font-black text-white sm:text-3xl">Excelência em cada detalhe</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {["Perícia Cautelar 360°", "Troca & Financiamento", "Garantia & Pós-Venda"].map((label, i) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setActiveTab(i)}
                  className={`rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                    activeTab === i
                      ? "btn-futuristic bg-amber-500 text-zinc-950"
                      : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  0{i + 1}. {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            <div className="relative h-64 overflow-hidden rounded-2xl bg-zinc-950 sm:h-80 lg:col-span-7">
              {[
                {
                  img: "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1000&q=80",
                  title: "Laudo Cautelar 100% Aprovado",
                  desc: "Todos os veículos do pátio passam por inspeção estrutural rigorosa, leitura eletrônica de módulos, verificação de pintura e histórico documental completo antes de serem anunciados.",
                },
                {
                  img: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1000&q=80",
                  title: "Avaliação Justa & Aprovação Rápida",
                  desc: "Recebemos seu veículo usado como entrada com avaliação transparente baseada no mercado real e financiamento nos principais bancos em até 60x com taxas competitivas.",
                },
                {
                  img: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80",
                  title: "Garantia de Motor & Câmbio",
                  desc: "Saia da loja com tranquilidade total: revisões preventivas realizadas antes da entrega e suporte dedicado de pós-venda em Papanduva e região.",
                },
              ].map((tab, i) => (
                <img
                  key={tab.title}
                  src={tab.img}
                  alt={tab.title}
                  className={`absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out ${
                    activeTab === i ? "scale-100 opacity-100" : "scale-105 opacity-0"
                  }`}
                />
              ))}
            </div>

            <div className="lg:col-span-5">
              {activeTab === 0 && (
                <div className="space-y-3 transition-all duration-500">
                  <span className="inline-block rounded bg-emerald-500/15 px-2.5 py-1 text-[11px] font-bold text-emerald-400">Procedência Garantida</span>
                  <h3 className="text-2xl font-black text-white">Laudo Cautelar 100% Aprovado</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">
                    Todos os veículos do pátio passam por inspeção estrutural rigorosa, leitura eletrônica de módulos, verificação de pintura e histórico documental completo antes de serem anunciados.
                  </p>
                </div>
              )}
              {activeTab === 1 && (
                <div className="space-y-3 transition-all duration-500">
                  <span className="inline-block rounded bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-400">Crédito Facilitado</span>
                  <h3 className="text-2xl font-black text-white">Avaliação Justa &amp; Aprovação Rápida</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">
                    Recebemos seu veículo usado como entrada com avaliação transparente baseada no mercado real e financiamento nos principais bancos em até 60x com taxas competitivas.
                  </p>
                </div>
              )}
              {activeTab === 2 && (
                <div className="space-y-3 transition-all duration-500">
                  <span className="inline-block rounded bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-400">Tranquilidade Total</span>
                  <h3 className="text-2xl font-black text-white">Garantia de Motor &amp; Câmbio</h3>
                  <p className="text-sm leading-relaxed text-zinc-400">
                    Saia da loja com tranquilidade total: revisões preventivas realizadas antes da entrega e suporte dedicado de pós-venda em Papanduva e região.
                  </p>
                </div>
              )}

              <div className="mt-6">
                <a
                  href={consultLink || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-amber-500/50 bg-amber-500/15 px-5 py-2.5 text-xs font-black uppercase text-amber-400 transition hover:bg-amber-500 hover:text-zinc-950"
                >
                  Falar com Consultor →
                </a>
              </div>
            </div>
          </div>
        </section>
      
        <footer className="mt-12 border-t border-zinc-800/80 pt-8 pb-6 text-center text-xs text-zinc-500">
          <div className="mb-2 flex items-center justify-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-400 animate-ping" />
            <p className="text-sm font-black tracking-wider text-white">CARBON <span className="text-amber-400">MOTORS</span></p>
          </div>
          <p className="font-semibold text-zinc-400">Seminovos Selecionados, Financiamento &amp; Consultoria Automotiva</p>
          <p className="mt-1">Papanduva — SC • Segunda a Sexta 08h às 18h30 | Sábado 08h às 13h</p>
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

      
      {/* Modal de Ficha Técnica Completa do Veículo */}
      {selectedCar && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedCar(null); }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-amber-500/40 bg-[#111319] text-zinc-100 shadow-2xl">
            <div className="relative h-64 w-full bg-zinc-950 sm:h-80">
              <img
                src={resolveProductImage(selectedCar.image_url, selectedCar.name)}
                alt={selectedCar.name}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#111319] to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedCar(null)}
                className="absolute right-4 top-4 rounded-xl border border-white/20 bg-zinc-950/80 px-3 py-1.5 text-xs font-black text-white hover:border-amber-400"
              >
                Fechar ✕
              </button>
              <span className="absolute bottom-3 left-4 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300">
                ✓ Laudo Cautelar 100% Aprovado
              </span>
            </div>

            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 pb-4">
                <div>
                  <h2 className="text-xl font-black text-white sm:text-2xl">{selectedCar.name}</h2>
                  <p className="mt-1 text-xs font-semibold text-amber-400">Pronta entrega • Garantia Carbon Motors</p>
                </div>
                <div className="text-right">
                  {hasPromo(selectedCar) && (
                    <p className="text-xs text-zinc-500 line-through">{formatBRL(selectedCar.price_cents)}</p>
                  )}
                  <p className="text-2xl font-black text-amber-400">{formatBRL(effectivePriceCents(selectedCar))}</p>
                  <p className="text-[11px] text-zinc-400">
                    ou 30% entrada + 48x {formatBRL(Math.round((effectivePriceCents(selectedCar) * 0.7) / 48))}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400">
                  Ficha Técnica, Opcionais &amp; Histórico
                </h3>
                <div className="mt-2 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-sm leading-relaxed whitespace-pre-line text-zinc-200">
                  {cleanStr(selectedCar.description) || "Veículo revisado com manual, chave reserva e perícia cautelar aprovada."}
                </div>

                {selectedCar.description && selectedCar.description.includes("•") && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {cleanStr(selectedCar.description)
                      .split("•")
                      .map((item) => item.trim())
                      .filter(Boolean)
                      .map((tag) => (
                        <span
                          key={tag}
                          className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-300"
                        >
                          {tag}
                        </span>
                      ))}
                  </div>
                )}
              </div>

              <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSelectedCar(null)}
                  className="rounded-xl border border-zinc-700 bg-zinc-900 py-3 text-xs font-bold uppercase text-zinc-300 hover:border-zinc-500"
                >
                  Voltar ao Estoque
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const car = selectedCar;
                    setSelectedCar(null);
                    addToGarage(car);
                  }}
                  className="rounded-xl bg-amber-500 py-3 text-xs font-black uppercase text-zinc-950 shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:brightness-110"
                >
                  Tenho Interesse / Proposta →
                </button>
              </div>
            </div>
          </div>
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