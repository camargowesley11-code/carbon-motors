import { queryOptions } from "@tanstack/react-query";
import type { Category, Product, Unit } from "./store";

export const DEMO_UNITS: Unit[] = [
  {
    id: "unit-matriz",
    name: "Matriz — Centro Papanduva",
    whatsapp: "5547999990001",
    hours: "Seg a Sex 08h às 18h30 • Sáb 08h às 13h",
    is_open: true,
  },
  {
    id: "unit-patio",
    name: "Pátio BR-116 — Seminovos",
    whatsapp: "5547999990002",
    hours: "Seg a Sáb 08h30 às 18h",
    is_open: true,
  },
];

export const DEMO_CATEGORIES: Category[] = [
  { id: "cat-suvs", name: "SUVs & Crossovers", sort_order: 1 },
  { id: "cat-sedans", name: "Sedans Premium", sort_order: 2 },
  { id: "cat-picapes", name: "Picapes 4x4", sort_order: 3 },
  { id: "cat-hatches", name: "Hatches & Compactos", sort_order: 4 },
];

export const DEMO_PRODUCTS: Product[] = [
  {
    id: "car-corolla",
    name: "Toyota Corolla Altis Hybrid 1.8",
    description: "2023/2024 • 18.500 km • Automático CVT • Híbrido Flex • Único Dono",
    price_cents: 15890000,
    promo_price_cents: 15290000,
    image_url: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=900&q=80",
    category_id: "cat-sedans",
    in_cylinder: true,
    is_active: true,
  },
  {
    id: "car-compass",
    name: "Jeep Compass Limited T270 Turbo",
    description: "2022/2023 • 32.000 km • Automático • Teto Solar Panorâmico • Laudo OK",
    price_cents: 14990000,
    promo_price_cents: 14450000,
    image_url: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80",
    category_id: "cat-suvs",
    in_cylinder: true,
    is_active: true,
  },
  {
    id: "car-nivus",
    name: "VW Nivus Highline 200 TSI",
    description: "2023/2023 • 21.000 km • Automático • Painel Digital Active Info",
    price_cents: 11890000,
    promo_price_cents: 11390000,
    image_url: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80",
    category_id: "cat-suvs",
    in_cylinder: true,
    is_active: true,
  },
  {
    id: "car-s10",
    name: "Chevrolet S10 High Country 2.8 4x4",
    description: "2022/2022 • 48.000 km • Turbo Diesel • Automática • Capota Marítima",
    price_cents: 21500000,
    promo_price_cents: 20690000,
    image_url: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80",
    category_id: "cat-picapes",
    in_cylinder: true,
    is_active: true,
  },
  {
    id: "car-civic",
    name: "Honda Civic Touring 1.5 Turbo",
    description: "2021/2021 • 41.200 km • Automático • Teto Solar • Full LED",
    price_cents: 13690000,
    promo_price_cents: null,
    image_url: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80",
    category_id: "cat-sedans",
    in_cylinder: false,
    is_active: true,
  },
  {
    id: "car-polo",
    name: "VW Polo GTS 250 TSI",
    description: "2023/2023 • 15.800 km • Automático • Bancos Esportivos • Garantia",
    price_cents: 12490000,
    promo_price_cents: 11990000,
    image_url: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=80",
    category_id: "cat-hatches",
    in_cylinder: false,
    is_active: true,
  },
];

export const CUSTOM_PRODUCTS_KEY = "carbon_motors_custom_vehicles";

export function getCustomShowroomProducts(): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CUSTOM_PRODUCTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const storefrontQuery = queryOptions({
  queryKey: ["storefront"],
  staleTime: 0,
  queryFn: async () => {
    const customProducts = getCustomShowroomProducts();
    return {
      units: DEMO_UNITS,
      categories: DEMO_CATEGORIES,
      products: [...customProducts, ...DEMO_PRODUCTS],
    };
  },
});
