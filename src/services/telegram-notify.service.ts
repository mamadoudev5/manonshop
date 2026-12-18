import { prisma } from "@/lib/prisma";
import { escapeHtml, isTelegramConfigured, sendMessage } from "@/lib/telegram";
import { loadOrder, orderKeyboard, orderText } from "@/services/telegram-format";
import type { ContactInput } from "@/validators/contact.schema";

async function activeAdmins() {
  return prisma.telegramAdmin.findMany({ where: { isActive: true }, select: { chatId: true } });
}

/** Envoie la nouvelle commande à tous les admins. Ne lève jamais d'erreur : la commande est déjà enregistrée. */
export async function notifyNewOrder(orderNumber: string): Promise<void> {
  if (!isTelegramConfigured()) return;
  try {
    const order = await loadOrder(orderNumber);
    if (!order) return;
    const text = `🛒 <b>Nouvelle commande</b>\n\n${orderText(order)}`;
    const keyboard = orderKeyboard(order.orderNumber, order.status);
    let firstId: number | null = null;
    for (const admin of await activeAdmins()) {
      const sent = await sendMessage(admin.chatId, text, keyboard);
      if (sent && firstId === null) firstId = sent.message_id;
    }
    if (firstId !== null) await prisma.order.update({ where: { id: order.id }, data: { telegramMessageId: firstId } });
  } catch (error) {
    console.error("[telegram] notifyNewOrder", error instanceof Error ? error.message : error);
  }
}

export async function notifyCustomerCancelled(orderNumber: string): Promise<void> {
  if (!isTelegramConfigured()) return;
  try {
    for (const admin of await activeAdmins()) {
      await sendMessage(admin.chatId, `❌ Le client a annulé la commande <b>${escapeHtml(orderNumber)}</b>. Le stock a été remis en vente.`);
    }
  } catch (error) {
    console.error("[telegram] notifyCustomerCancelled", error instanceof Error ? error.message : error);
  }
}

/** Message envoyé depuis le formulaire de contact du site. */
export async function notifyContactMessage(m: ContactInput): Promise<void> {
  if (!isTelegramConfigured()) return;
  try {
    const text = [
      "✉️ <b>Nouveau message (formulaire de contact)</b>",
      "",
      `👤 ${escapeHtml(m.name)}`,
      `📞 ${escapeHtml(m.phone)}`,
      ...(m.email ? [`📧 ${escapeHtml(m.email)}`] : []),
      "",
      escapeHtml(m.message),
    ].join("\n");
    for (const admin of await activeAdmins()) await sendMessage(admin.chatId, text);
  } catch (error) {
    console.error("[telegram] notifyContactMessage", error instanceof Error ? error.message : error);
  }
}

/** Nouvel avis client, à valider dans l'administration. */
export async function notifyNewReview(productId: string, rating: number): Promise<void> {
  if (!isTelegramConfigured()) return;
  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { name: true },
    });
    const text = `⭐ <b>Nouvel avis à valider</b>\n\n${escapeHtml(product?.name ?? "Produit")} : ${"★".repeat(rating)}${"☆".repeat(5 - rating)}\nÀ modérer dans l'administration, rubrique Avis.`;
    for (const admin of await activeAdmins()) {
      await sendMessage(admin.chatId, text);
    }
  } catch (error) {
    console.error(
      "[telegram] notifyNewReview",
      error instanceof Error ? error.message : error,
    );
  }
}