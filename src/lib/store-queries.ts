import { queryOptions } from "@tanstack/react-query";
import type { Category, Product, Unit } from "./store";

export const SHOWROOM_LOCAL_KEY = "carbon_showroom_custom_vehicles";

const DEMO_UNITS: Unit[] = [
  {
    id: "unit-1",
    name: "Matriz â€” Centro Papanduva",
    whatsapp: "47999999999",
    hours: "Seg a Sex 08h Ã s 18h30 â€¢ SÃ¡b 08h Ã s 13h",
    is_open: true,
    sort_order: 1,
  },
  {
    id: "unit-2",
    name: "PÃ¡tio BR-116 â€” Seminovos",
    whatsapp: "47999999999",
    hours: "Seg a Sex 08h Ã s 18h30 â€¢ SÃ¡b 08h Ã s 16h",
    is_open: true,
    sort_order: 2,
  },
];

const DEMO_CATEGORIES: Category[] = [
  { id: "cat-suv", name: "SUVs & Crossovers", is_active: true, sort_order: 1 },
  { id: "cat-sedan", name: "Sedans Premium", is_active: true, sort_order: 2 },
  { id: "cat-picape", name: "Picapes 4x4", is_active: true, sort_order: 3 },
  { id: "cat-hatch", name: "Hatches & Compactos", is_active: true, sort_order: 4 },
];

const DEMO_PRODUCTS: Product[] = [
  {
    id: "car-1",
    name: "Toyota Corolla Altis Hybrid 1.8",
    description: "2023/2024 â€¢ 18.500 km â€¢ CVT â€¢ HÃ­brido â€” Ãšnico dono, teto solar e pacote Safety Sense.",
    category_id: "cat-sedan",
    price_cents: 15890000,
    promo_price_cents: 15290000,
    image_url: ("https://" + "https://pexels.com"),
    is_active: true,
    in_cylinder: true,
    sort_order: 1,
  },
  {
    id: "car-2",
    name: "Jeep Compass Limited T270 Turbo",
    description: "2022/2023 â€¢ 34.200 km â€¢ AutomÃ¡tico â€¢ Flex â€” Laudo 100% aprovado, painel TFT e bancos em couro.",
    category_id: "cat-suv",
    price_cents: 14490000,
    promo_price_cents: null,
    image_url: ("https://" + "https://pexels.com"),
    is_active: true,
    in_cylinder: true,
    sort_order: 2,
  },
  {
    id: "car-3",
    name: "VW Nivus Highline 200 TSI",
    description: "2023/2023 â€¢ 21.000 km â€¢ AutomÃ¡tico â€¢ Flex â€” VW Play, piloto adaptativo ACC e chave presencial.",
    category_id: "cat-suv",
    price_cents: 11850000,
    promo_price_cents: 11390000,
    image_url: ("https://" + "https://pexels.com"),
    is_active: true,
    in_cylinder: true,
    sort_order: 3,
  },
  {
    id: "car-4",
    name: "Chevrolet S10 High Country 2.8 4x4",
    description: "2022/2022 â€¢ 49.800 km â€¢ AutomÃ¡tico â€¢ Diesel â€” TraÃ§Ã£o 4x4 com reduzida, capota marÃ­tima e Wi-Fi.",
    category_id: "cat-picape",
    price_cents: 21990000,
    promo_price_cents: null,
    image_url: ("https://" + "https://pexels.com"),
    is_active: true,
    in_cylinder: true,
    sort_order: 4,
  },
  {
    id: "car-5",
    name: "Honda Civic Touring 1.5 Turbo",
    description: "2021/2021 â€¢ 39.000 km â€¢ CVT â€¢ Gasolina â€” Motor 173cv, LaneWatch, som premium e farÃ³is Full LED.",
    category_id: "cat-sedan",
    price_cents: 13990000,
    promo_price_cents: null,
    image_url: ("https://" + "https://pexels.com"),
    is_active: true,
    in_cylinder: true,
    sort_order: 5,
  },
  {
    id: "car-6",
    name: "Hyundai Creta Ultimate 2.0 Flex",
    description: "2023/2024 â€¢ 14.500 km â€¢ AutomÃ¡tico â€¢ Flex â€” CÃ¢mera 360Â°, teto solar panorÃ¢mico e garantia de fÃ¡brica.",
    category_id: "cat-suv",
    price_cents: 14950000,
    promo_price_cents: 14490000,
    image_url: ("https://" + "https://pexels.com"),
    is_active: true,
    in_cylinder: false,
    sort_order: 6,
  },
];

export function getCustomShowroomProducts(): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SHOWROOM_LOCAL_KEY);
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

