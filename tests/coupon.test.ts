import type { Coupon } from "@prisma/client";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import { evaluateCoupon, normalizeCouponCode } from "@/services/coupon.service";

const NOW = new Date("2026-12-15T12:00:00.000Z");

function coupon(overrides: Partial<Coupon> = {}): Coupon {
  return {
    id: "c1",
    code: "TEST",
    type: "PERCENT",
    value: 10,
    minOrderAmount: null,
    maxUses: null,
    usedCount: 0,
    startsAt: null,
    endsAt: null,
    isActive: true,
    createdAt: NOW,
    ...overrides,
  };
}

describe("codes promo", () => {
  it("normalise le code", () => {
    expect(normalizeCouponCode("  bienvenue10 ")).toBe("BIENVENUE10");
  });

  it("calcule un pourcentage arrondi vers le bas", () => {
    expect(evaluateCoupon(coupon({ value: 10 }), 12_505, NOW)).toEqual({ ok: true, discount: 1250 });
  });

  it("applique un montant fixe, plafonné au sous-total", () => {
    expect(evaluateCoupon(coupon({ type: "FIXED", value: 2000 }), 5000, NOW)).toEqual({ ok: true, discount: 2000 });
    expect(evaluateCoupon(coupon({ type: "FIXED", value: 9000 }), 5000, NOW)).toEqual({ ok: true, discount: 5000 });
  });

  it("refuse un code inconnu ou désactivé", () => {
    expect(evaluateCoupon(null, 5000, NOW).ok).toBe(false);
    expect(evaluateCoupon(coupon({ isActive: false }), 5000, NOW).ok).toBe(false);
  });

  it("refuse hors période", () => {
    expect(evaluateCoupon(coupon({ startsAt: new Date("2026-12-20T00:00:00Z") }), 5000, NOW).ok).toBe(false);
    expect(evaluateCoupon(coupon({ endsAt: new Date("2026-12-10T23:59:59Z") }), 5000, NOW).ok).toBe(false);
    expect(evaluateCoupon(coupon({ endsAt: new Date("2026-12-15T23:59:59Z") }), 5000, NOW).ok).toBe(true);
  });

  it("refuse quand le quota est atteint", () => {
    expect(evaluateCoupon(coupon({ maxUses: 5, usedCount: 5 }), 5000, NOW).ok).toBe(false);
    expect(evaluateCoupon(coupon({ maxUses: 5, usedCount: 4 }), 5000, NOW).ok).toBe(true);
  });

  it("refuse sous le minimum de commande", () => {
    expect(evaluateCoupon(coupon({ minOrderAmount: 10_000 }), 9_999, NOW).ok).toBe(false);
    expect(evaluateCoupon(coupon({ minOrderAmount: 10_000 }), 10_000, NOW).ok).toBe(true);
  });

  it("ne donne jamais une réduction nulle ou négative", () => {
    expect(evaluateCoupon(coupon({ value: 10 }), 5, NOW).ok).toBe(false);
  });
});