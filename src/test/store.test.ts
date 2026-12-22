import { describe, expect, it } from "vitest";
import {
  buildOrderMessage,
  cartTotalCents,
  discountPercent,
  effectivePriceCents,
  formatBRL,
  parseBRLToCents,
  whatsappUrl,
  type Product,
} from "@/lib/store";

const product = (over: Partial<Product>): Product => ({
  id: "p1",
  name: "Protetor Solar",
  description: "",
  category_id: null,
  price_cents: 6990,
  promo_price_cents: 4990,
  image_url: null,
  is_active: true,
  in_cylinder: false,
  sort_order: 0,
  ...over,
});

describe("preços", () => {
  it("cobra o preço promocional quando existe", () => {
    expect(effectivePriceCents(product({}))).toBe(4990);
    expect(effectivePriceCents(product({ promo_price_cents: null }))).toBe(6990);
    expect(discountPercent(product({}))).toBe(29);
  });

  it("formata e lê valores em reais", () => {
    expect(formatBRL(4990)).toBe("R$ 49,90");
    expect(formatBRL(123456)).toBe("R$ 1.234,56");
    expect(parseBRLToCents("49,90")).toBe(4990);
    expect(parseBRLToCents("1.234,56")).toBe(123456);
    expect(parseBRLToCents("49.9")).toBe(4990);
    expect(parseBRLToCents("abc")).toBeNull();
  });
});

describe("pedido pelo WhatsApp", () => {
  const lines = [
    { product: product({}), quantity: 2 },
    { product: product({ id: "p2", name: "Ômega 3", price_cents: 7490, promo_price_cents: null }), quantity: 1 },
  ];

  it("soma o total do carrinho", () => {
    expect(cartTotalCents(lines)).toBe(4990 * 2 + 7490);
  });

  it("informa unidade, itens, total, endereço e pagamento", () => {
    const msg = buildOrderMessage({
      unitName: "Unidade 1 - Centro",
      lines,
      customerName: "Ana",
      address: "Rua A, 10",
      payment: "Pix",
    });
    expect(msg).toContain("Unidade: Unidade 1 - Centro");
    expect(msg).toContain("• 2x Protetor Solar — R$ 99,80");
    expect(msg).toContain("*Total: R$ 174,70*");
    expect(msg).toContain("Endereço: Rua A, 10");
    expect(msg).toContain("Pagamento: Pix");
  });

  it("monta o link para o WhatsApp da filial", () => {
    expect(whatsappUrl("(11) 98888-7777", "Olá")).toBe("https://wa.me/5511988887777?text=Ol%C3%A1");
    expect(whatsappUrl("", "Olá")).toBeNull();
  });
});
