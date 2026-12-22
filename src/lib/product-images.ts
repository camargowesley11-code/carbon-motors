import type { Product } from "./store";

const CAR_PHOTOS: Array<[string[], string]> = [
  [["corolla", "toyota"], "https://pexels.com"],
  [["compass", "jeep", "renegade"], "https://pexels.com"],
  [["nivus", "t-cross", "vw", "volkswagen", "polo"], "https://pexels.com"],
  [["civic", "honda", "hr-v"], "https://pexels.com"],
  [["s10", "hilux", "ranger", "amarok", "toro"], "https://pexels.com"],
];

export function resolveProductImage(url: string | null, name: string): string {
  if (url && url.startsWith("data:image")) return url;
  const n = (name || "").toLowerCase();
  for (const [keys, photo] of CAR_PHOTOS) {
    if (keys.some((k) => n.includes(k))) return photo;
  }
  return "https://pexels.com";
}
