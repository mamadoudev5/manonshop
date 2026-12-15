import { describe, expect, it } from "vitest";
import { cartSchema, checkoutSchema } from "@/validators/order.schema";
import { couponSchema, zoneSchema } from "@/validators/admin.schema";

const validCheckout = {
  idempotencyKey: "3f2b8c1e-4d5a-4e6f-8a9b-0c1d2e3f4a5b",
  customerName: "Awa Traoré",
  customerPhone: "+223 70 00 00 00",
  customerEmail: null,
  deliveryZoneId: "zone1",
  neighborhood: null,
  details: "Près du marché, rue 12",
  notes: null,
  couponCode: null,
  cart: JSON.stringify([{ productId: "p1", quantity: 2 }]),
};

describe("commande", () => {
  it("accepte une commande valide", () => {
    expect(checkoutSchema.safeParse(validCheckout).success).toBe(true);
  });

  it("refuse un téléphone invalide", () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, customerPhone: "abc" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...validCheckout, customerPhone: "123" }).success).toBe(false);
  });

  it("refuse une clé anti-doublon qui n'est pas un UUID", () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, idempotencyKey: "123" }).success).toBe(false);
  });

  it("refuse un panier illisible, vide ou abusif", () => {
    expect(checkoutSchema.safeParse({ ...validCheckout, cart: "pas du json" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...validCheckout, cart: "[]" }).success).toBe(false);
    expect(cartSchema.safeParse([{ productId: "p1", quantity: 11 }]).success).toBe(false);
    expect(cartSchema.safeParse([{ productId: "p1", quantity: 0 }]).success).toBe(false);
    expect(cartSchema.safeParse([{ productId: "p1", quantity: 1.5 }]).success).toBe(false);
    const tooMany = Array.from({ length: 21 }, (_, i) => ({ productId: `p${i}`, quantity: 1 }));
    expect(cartSchema.safeParse(tooMany).success).toBe(false);
    const huge = JSON.stringify(Array.from({ length: 500 }, (_, i) => ({ productId: `p${i}`, quantity: 1 })));
    expect(checkoutSchema.safeParse({ ...validCheckout, cart: huge }).success).toBe(false);
  });

  it("ne fait pas confiance à un prix envoyé par le client", () => {
    const parsed = checkoutSchema.safeParse({
      ...validCheckout,
      cart: JSON.stringify([{ productId: "p1", quantity: 1, price: 1 }]),
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.cart[0]).toEqual({ productId: "p1", quantity: 1 });
  });
});

const validCoupon = { code: "promo10", type: "PERCENT", value: "10", minOrderAmount: "", maxUses: "", startsAt: "", endsAt: "" };

describe("coupon (admin)", () => {
  it("met le code en majuscules et vide les champs optionnels", () => {
    const r = couponSchema.safeParse(validCoupon);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data).toMatchObject({ code: "PROMO10", value: 10, minOrderAmount: null, maxUses: null, startsAt: null, endsAt: null });
  });

  it("refuse un pourcentage supérieur à 100", () => {
    expect(couponSchema.safeParse({ ...validCoupon, value: "150" }).success).toBe(false);
  });

  it("refuse une fin avant le début", () => {
    expect(couponSchema.safeParse({ ...validCoupon, startsAt: "2026-12-20", endsAt: "2026-12-10" }).success).toBe(false);
  });

  it("inclut tout le dernier jour", () => {
    const r = couponSchema.safeParse({ ...validCoupon, endsAt: "2026-12-20" });
    expect(r.success && r.data.endsAt?.toISOString()).toBe("2026-12-20T23:59:59.999Z");
  });

  it("refuse un code avec des caractères spéciaux", () => {
    expect(couponSchema.safeParse({ ...validCoupon, code: "a b!" }).success).toBe(false);
  });
});

describe("zone de livraison (admin)", () => {
  it("accepte des frais avec espaces", () => {
    const r = zoneSchema.safeParse({ name: "Bamako", fee: "1 500", freeAbove: "", estimatedDays: "" });
    expect(r.success && r.data.fee).toBe(1500);
  });

  it("refuse des frais négatifs ou non numériques", () => {
    expect(zoneSchema.safeParse({ name: "Bamako", fee: "-5", freeAbove: "", estimatedDays: "" }).success).toBe(false);
    expect(zoneSchema.safeParse({ name: "Bamako", fee: "abc", freeAbove: "", estimatedDays: "" }).success).toBe(false);
  });
});