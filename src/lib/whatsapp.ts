import { SITE_INFO } from "@/lib/site-info";
import { formatFCFA } from "@/lib/utils";

/** Numéro WhatsApp de la boutique (chiffres seulement) ou null s'il n'est pas renseigné correctement. */
export function whatsappNumber(): string | null {
  const digits = SITE_INFO.whatsapp.replace(/\D/g, "");
  return /^\d{8,15}$/.test(digits) ? digits : null;
}

/** Lien WhatsApp avec un message prérempli, ou null si aucun numéro n'est configuré. */
export function whatsappLink(message: string): string | null {
  const number = whatsappNumber();
  return number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null;
}

export type OrderForMessage = {
  orderNumber: string;
  customerName: string;
  subtotal: number;
  discountTotal: number;
  deliveryFee: number;
  total: number;
  shippingCity: string;
  shippingNeighborhood: string | null;
  shippingDetails: string;
  items: { name: string; quantity: number; lineTotal: number }[];
};

/** Message envoyé à la boutique une fois la commande enregistrée. */
export function orderWhatsAppMessage(order: OrderForMessage): string {
  const lines = [
    `Bonjour ManonShop, je confirme ma commande ${order.orderNumber} :`,
    "",
    ...order.items.map((i) => `• ${i.quantity} × ${i.name} : ${formatFCFA(i.lineTotal)}`),
    "",
    ...(order.discountTotal > 0 ? [`Réduction : -${formatFCFA(order.discountTotal)}`] : []),
    `Livraison : ${order.deliveryFee === 0 ? "offerte" : formatFCFA(order.deliveryFee)}`,
    `Total à payer à la livraison : ${formatFCFA(order.total)}`,
    "",
    `Nom : ${order.customerName}`,
    `Adresse : ${order.shippingDetails}${order.shippingNeighborhood ? `, ${order.shippingNeighborhood}` : ""}, ${order.shippingCity}`,
  ];
  return lines.join("\n");
}