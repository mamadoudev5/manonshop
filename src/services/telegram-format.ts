import type { OrderStatus } from "@prisma/client";
import { orderStatusLabels } from "@/lib/order-status";
import { escapeHtml, type Keyboard } from "@/lib/telegram";
import { formatFCFA } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

const STATUS_ICON: Record<OrderStatus, string> = {
  PENDING: "🕒",
  CONFIRMED: "✅",
  PREPARING: "📦",
  SHIPPED: "🚚",
  DELIVERED: "🎉",
  CANCELLED: "❌",
};

export async function loadOrder(orderNumber: string) {
  return prisma.order.findUnique({ where: { orderNumber }, include: { items: true } });
}
export type LoadedOrder = NonNullable<Awaited<ReturnType<typeof loadOrder>>>;

export function orderText(order: LoadedOrder): string {
  const lines = order.items.map((i) => `• ${escapeHtml(i.name)} × ${i.quantity} — ${formatFCFA(i.lineTotal)}`);
  const parts = [
    `${STATUS_ICON[order.status]} <b>Commande ${order.orderNumber}</b>`,
    `<i>${orderStatusLabels[order.status] ?? order.status}</i>`,
    "",
    ...lines,
    "",
    `Sous-total : ${formatFCFA(order.subtotal)}`,
    ...(order.discountTotal > 0 ? [`Remise${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ""} : -${formatFCFA(order.discountTotal)}`] : []),
    `Livraison : ${formatFCFA(order.deliveryFee)}`,
    `<b>Total à encaisser : ${formatFCFA(order.total)}</b>`,
    "",
    `👤 ${escapeHtml(order.customerName)}`,
    `📞 ${escapeHtml(order.customerPhone)}`,
    `📍 ${escapeHtml(order.shippingCity)}${order.shippingNeighborhood ? `, ${escapeHtml(order.shippingNeighborhood)}` : ""}`,
    escapeHtml(order.shippingDetails),
    ...(order.notes ? ["", `📝 ${escapeHtml(order.notes)}`] : []),
  ];
  return parts.join("\n");
}

/** Boutons selon l'état actuel. cancelAsk = étape de confirmation de l'annulation. */
export function orderKeyboard(orderNumber: string, status: OrderStatus, cancelAsk = false): Keyboard {
  const n = orderNumber;
  if (cancelAsk) {
    return [[
      { text: "⚠️ Oui, annuler", callback_data: `st:X:${n}` },
      { text: "↩️ Non", callback_data: `st:n:${n}` },
    ]];
  }
  const cancel = { text: "❌ Annuler", callback_data: `st:x:${n}` };
  switch (status) {
    case "PENDING":
      return [[{ text: "✅ Confirmer", callback_data: `st:c:${n}` }, cancel]];
    case "CONFIRMED":
      return [[{ text: "📦 Préparer", callback_data: `st:p:${n}` }, cancel]];
    case "PREPARING":
      return [[{ text: "🚚 Expédier", callback_data: `st:s:${n}` }, cancel]];
    case "SHIPPED":
      return [[{ text: "🎉 Livrée", callback_data: `st:d:${n}` }, cancel]];
    default:
      return [];
  }
}