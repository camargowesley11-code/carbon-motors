export type Unit = {
  id: string;
  name: string;
  whatsapp: string;
  hours: string;
  is_open: boolean;
  sort_order: number;
};

export type Category = {
  id: string;
  name: string;
  is_active: boolean;
  sort_order: number;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  category_id: string | null;
  price_cents: number;
  promo_price_cents: number | null;
  image_url: string | null;
  is_active: boolean;
  in_cylinder: boolean;
  sort_order: number;
};

export type CartLine = { product: Product; quantity: number };

export const PAYMENT_METHODS = ["Pix", "Cart?o na entrega"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

type Priced = Pick<Product, "price_cents" | "promo_price_cents">;

export function hasPromo(p: Priced): boolean {
  return p.promo_price_cents !== null && p.promo_price_cents < p.price_cents;
}

export function effectivePriceCents(p: Priced): number {
  return p.promo_price_cents !== null && p.promo_price_cents < p.price_cents
    ? p.promo_price_cents
    : p.price_cents;
}

export function discountPercent(p: Priced): number {
  if (p.promo_price_cents === null || p.promo_price_cents >= p.price_cents) return 0;
  return Math.round((1 - p.promo_price_cents / p.price_cents) * 100);
}

export function formatBRL(cents: number): string {
  const v = Math.round(cents);
  const int = Math.floor(v / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const dec = String(v % 100).padStart(2, "0");
  return `R$ ${int},${dec}`;
}

export function parseBRLToCents(input: string): number | null {
  let s = input.trim().replace(/[R$\s]/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(Number.parseFloat(s) * 100);
}

export function cartTotalCents(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + effectivePriceCents(l.product) * l.quantity, 0);
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

export function buildOrderMessage(input: {
  unitName: string;
  lines: CartLine[];
  customerName: string;
  address: string;
  payment: PaymentMethod;
}): string {
  const items = input.lines.map(
    (l) =>
      `â€¢ ${l.quantity}x ${l.product.name} ? ${formatBRL(effectivePriceCents(l.product) * l.quantity)}`,
  );
  const out = [
    "*Nova Proposta de Veículo ? AC Farma*",
    `Unidade: ${input.unitName}`,
    "",
    "*Itens:*",
    ...items,
    "",
    `*Total: ${formatBRL(cartTotalCents(input.lines))}*`,
    "",
  ];
  if (input.customerName.trim()) out.push(`Cliente: ${input.customerName.trim()}`);
  out.push(`Endere?o: ${input.address.trim()}`, `Pagamento: ${input.payment}`);
  return out.join("\n");
}

/** Builds a wa.me link; returns null while the unit has no WhatsApp number. */
export function whatsappUrl(number: string, text: string): string | null {
  let digits = number.replace(/\D/g, "");
  if (digits.length < 10) return null;
  if (digits.length <= 11) digits = `55${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

