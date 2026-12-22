import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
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
    const [uRes, cRes, pRes] = await Promise.all([
      supabase.from("units").select("*").order("sort_order"),
      supabase.from("categories").select("*").order("sort_order"),
      supabase.from("products").select("*").eq("is_active", true).order("sort_order").order("name"),
    ]);

    return {
      units: (uRes.data && uRes.data.length > 0 ? uRes.data : DEMO_UNITS) as Unit[],
      categories: (cRes.data && cRes.data.length > 0 ? cRes.data : DEMO_CATEGORIES) as Category[],
      products: (pRes.data || []) as Product[],
    };
  },
});
