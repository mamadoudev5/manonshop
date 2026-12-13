import type { Coupon } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { formatFCFA } from "@/lib/utils";

export function normalizeCouponCode(code: string): string {
  return code.trim().toUpperCase();
}

export function findCoupon(code: string) {
  return prisma.coupon.findUnique({ where: { code: normalizeCouponCode(code) } });
}

export type CouponEvaluation = { ok: true; discount: number } | { ok: false; message: string };

/** Vérifie un code promo et calcule la réduction (sur le sous-total, jamais sur la livraison). */
export function evaluateCoupon(coupon: Coupon | null, subtotal: number, now = new Date()): CouponEvaluation {
  if (!coupon || !coupon.isActive) return { ok: false, message: "Code promo invalide." };
  if (coupon.startsAt && coupon.startsAt > now) return { ok: false, message: "Ce code n'est pas encore valable." };
  if (coupon.endsAt && coupon.endsAt < now) return { ok: false, message: "Ce code a expiré." };
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { ok: false, message: "Ce code n'est plus disponible." };
  }
  if (coupon.minOrderAmount !== null && subtotal < coupon.minOrderAmount) {
    return { ok: false, message: `Commande minimum de ${formatFCFA(coupon.minOrderAmount)} pour ce code.` };
  }

  const raw = coupon.type === "PERCENT" ? Math.floor((subtotal * coupon.value) / 100) : coupon.value;
  const discount = Math.min(Math.max(raw, 0), subtotal);
  if (discount <= 0) return { ok: false, message: "Ce code ne donne aucune réduction sur ce panier." };
  return { ok: true, discount };
}