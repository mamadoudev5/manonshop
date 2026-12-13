import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Cycle de vie d'une commande. Une seule porte d'entrée pour changer un état :
 * le client (annulation), le bot Telegram (module 9) et l'administration (module 10) passent tous par ici.
 */
export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
  DELIVERED: [],
  CANCELLED: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

export type ChangeStatusResult =
  | { ok: true; orderNumber: string; from: OrderStatus; to: OrderStatus }
  | { ok: false; reason: "NOT_FOUND" | "INVALID_TRANSITION"; from?: OrderStatus };

export async function changeOrderStatus(input: {
  orderNumber: string;
  to: OrderStatus;
  /** "user:<id>", "telegram:<chatId>", "admin:<id>" ou "system". */
  actor: string;
  note?: string;
}): Promise<ChangeStatusResult> {
  return prisma.$transaction(async (tx): Promise<ChangeStatusResult> => {
    const order = await tx.order.findUnique({
      where: { orderNumber: input.orderNumber },
      include: { items: { select: { productId: true, quantity: true } } },
    });
    if (!order) return { ok: false, reason: "NOT_FOUND" };
    if (!canTransition(order.status, input.to)) {
      return { ok: false, reason: "INVALID_TRANSITION", from: order.status };
    }

    // Le changement n'a lieu que si l'état n'a pas bougé entre-temps (deux clics simultanés).
    const updated = await tx.order.updateMany({
      where: { id: order.id, status: order.status },
      data: { status: input.to, ...(input.to === "DELIVERED" ? { paymentStatus: "PAID" as const } : {}) },
    });
    if (updated.count !== 1) return { ok: false, reason: "INVALID_TRANSITION", from: order.status };

    if (input.to === "CANCELLED") {
      // Le stock réservé à la commande est remis en vente.
      for (const item of order.items) {
        if (item.productId) {
          await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        }
      }
      if (order.couponId) {
        await tx.coupon.updateMany({ where: { id: order.couponId, usedCount: { gt: 0 } }, data: { usedCount: { decrement: 1 } } });
      }
    }

    if (input.to === "DELIVERED") {
      // Paiement à la livraison : l'argent est encaissé à la remise du colis.
      await tx.payment.updateMany({ where: { orderId: order.id }, data: { status: "PAID" } });
    }

    await tx.orderStatusHistory.create({
      data: { orderId: order.id, fromStatus: order.status, toStatus: input.to, note: input.note ?? null, actor: input.actor },
    });
    return { ok: true, orderNumber: order.orderNumber, from: order.status, to: input.to };
  });
}