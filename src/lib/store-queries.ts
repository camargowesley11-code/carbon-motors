import { queryOptions } from "@tanstack/react-query";
import type { Category, Product, Unit } from "./store";

export const DEMO_UNITS: Unit[] = [
  { id: "unit-matriz", name: "Matriz — Centro Papanduva", whatsapp: "5547999990001", hours: "Seg a Sex 08h às 18h30 • Sáb 08h às 13h", is_open: true },
  { id: "unit-patio", name: "Pátio BR-116 — Seminovos", whatsapp: "5547999990002", hours: "Seg a Sáb 08h30 às 18h", is_open: true },
];

export const DEMO_CATEGORIES: Category[] = [
  { id: "cat-suvs", name: "SUVs & Crossovers", sort_order: 1 },
  { id: "cat-sedans", name: "Sedans Premium", sort_order: 2 },
  { id: "cat-picapes", name: "Picapes 4x4", sort_order: 3 },
];

export const DEMO_PRODUCTS: Product[] = [];

export const storefrontQuery = queryOptions({
  queryKey: ["storefront"],
  staleTime: 0,
  queryFn: async () => {
    const k = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || "";
    const h = { "Content-Type": "application/json", "apikey": k };
    const [uJson, cJson, pJson] = await Promise.all([
      fetch("https://vskmfytezwwcdzcvziij.supabase.co/rest/v1/units?select=*&order=sort_order", { headers: h }).then(r => r.json()).catch(() => []),
      fetch("https://vskmfytezwwcdzcvziij.supabase.co/rest/v1/categories?select=*&order=sort_order", { headers: h }).then(r => r.json()).catch(() => []),
      fetch("https://vskmfytezwwcdzcvziij.supabase.co/rest/v1/products?select=*&order=sort_order,name", { headers: h }).then(r => r.json()).catch(() => []),
    ]);

    const allProducts = Array.isArray(pJson) ? pJson.filter((p: any) => p.is_active !== false) : [];
    return {
      units: (Array.isArray(uJson) && uJson.length > 0 ? uJson : DEMO_UNITS) as Unit[],
      categories: (Array.isArray(cJson) && cJson.length > 0 ? cJson : DEMO_CATEGORIES) as Category[],
      products: allProducts as Product[],
    };
  },
});
