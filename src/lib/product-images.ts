import type { Product } from "./store";

const CAR_MAP: Array<[string[], string]> = [
  [["corolla", "toyota"], "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=900&q=80"],
  [["compass", "jeep", "renegade"], "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80"],
  [["nivus", "t-cross", "vw", "volkswagen", "polo"], "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80"],
  [["civic", "honda", "hr-v"], "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80"],
  [["s10", "hilux", "ranger", "amarok", "toro"], "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80"],
];

export function resolveProductImage(product: Pick<Product, "name" | "image_url">): string {
  const url = (product.image_url || "").trim();
  if (url.startsWith("data:image") || (url.startsWith("https://") && !url.includes("farmacia") && !url.includes("placeholder"))) {
    return url;
  }
  const lower = (product.name || "").toLowerCase();
  for (const [keys, photo] of CAR_MAP) {
    if (keys.some((k) => lower.includes(k))) return photo;
  }
  return "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=900&q=80";
}
