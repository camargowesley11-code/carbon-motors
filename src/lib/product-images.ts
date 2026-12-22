import type { Product } from "./store";

const CAR_PHOTOS: Array<[string[], string]> = [
  [["corolla", "toyota"], "https://unsplash.com"],
  [["compass", "jeep", "renegade"], "https://unsplash.com"],
  [["nivus", "t-cross", "vw", "volkswagen", "polo", "golf"], "https://unsplash.com"],
  [["civic", "honda", "hr-v"], "https://unsplash.com"],
  [["s10", "hilux", "ranger", "amarok", "toro", "picape"], "https://unsplash.com"],
];

export function resolveProductImage(product: Pick<Product, "name" | "image_url">): string {
  const url = (product.image_url || "").trim();
  if (url.startsWith("data:image") || url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  const lower = (product.name || "").toLowerCase();
  for (const [keys, photo] of CAR_PHOTOS) {
    if (keys.some((k) => lower.includes(k))) return photo;
  }
  return "https://unsplash.com";
}
