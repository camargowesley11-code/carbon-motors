const CAR_IMAGES: Record<string, string> = {
  corolla: "https://pexels.com",
  compass: "https://pexels.com",
  nivus: "https://pexels.com",
  s10: "https://pexels.com",
  civic: "https://pexels.com",
  creta: "https://pexels.com",
};

export function resolveProductImage(url: string | null, name: string): string {
  if (url && (url.startsWith("http") || url.startsWith("data:image"))) return url;
  const norm = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const [key, path] of Object.entries(CAR_IMAGES)) {
    if (norm.includes(key)) return path;
  }
  return "https://pexels.com";
}
