import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { orderStatusLabels } from "@/lib/order-status";
import { answerCallbackQuery, editMessageText, escapeHtml, sendMessage, type Keyboard } from "@/lib/telegram";
import { formatFCFA } from "@/lib/utils";
import { changeOrderStatus } from "@/services/order-status.service";
import { loadOrder, orderKeyboard, orderText } from "@/services/telegram-format";

type TgChat = { id: number; type: string };
type TgMessage = { message_id: number; chat: TgChat; text?: string };
type TgCallback = { id: string; data?: string; message?: TgMessage };
export type TgUpdate = { update_id: number; message?: TgMessage; callback_query?: TgCallback };

const CODE_TO_STATUS: Record<string, OrderStatus> = { c: "CONFIRMED", p: "PREPARING", s: "SHIPPED", d: "DELIVERED" };
const ORDER_NUMBER = /^MS-\d{6}-[A-Z0-9]{5}$/;

async function isAdmin(chatId: string): Promise<boolean> {
  const admin = await prisma.telegramAdmin.findUnique({ where: { chatId }, select: { isActive: true } });
  return admin?.isActive === true;
}

const HELP = [
  "<b>Commandes du bot ManonShop</b>",
  "/orders — 10 dernières commandes",
  "/today — commandes du jour",
  "/stats — chiffres (jour, 7 jours, 30 jours)",
  "/stock — produits en stock bas",
  "/help — cette aide",
].join("\n");

export async function handleUpdate(update: TgUpdate): Promise<void> {
  if (update.callback_query) return handleCallback(update.callback_query);
  if (update.message?.text) return handleMessage(update.message);
}

async function handleMessage(message: TgMessage): Promise<void> {
  // Le bot ne répond qu'en conversation privée.
  if (message.chat.type !== "private") return;
  const chatId = String(message.chat.id);
  const command = (message.text ?? "").trim().split(/\s|@/)[0]?.toLowerCase() ?? "";

  if (!(await isAdmin(chatId))) {
    if (command === "/start") {
      await sendMessage(chatId, `⛔ Accès réservé à l'équipe ManonShop.\nVotre identifiant de chat : <code>${chatId}</code>`);
    }
    return;
  }

  switch (command) {
    case "/start":
    case "/help":
      return void (await sendMessage(chatId, `👋 Bienvenue.\n\n${HELP}`));
    case "/orders":
      return cmdOrders(chatId, false);
    case "/today":
      return cmdOrders(chatId, true);
    case "/stats":
      return cmdStats(chatId);
    case "/stock":
      return cmdStock(chatId);
    default:
      if (command.startsWith("/")) await sendMessage(chatId, `Commande inconnue.\n\n${HELP}`);
  }
}

function startOfToday(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0); // Le Mali est en UTC+0 : minuit local = minuit UTC.
  return d;
}

async function cmdOrders(chatId: string, todayOnly: boolean) {
  const orders = await prisma.order.findMany({
    where: todayOnly ? { createdAt: { gte: startOfToday() } } : {},
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { orderNumber: true, status: true, total: true, customerName: true },
  });
  if (orders.length === 0) return void (await sendMessage(chatId, todayOnly ? "Aucune commande aujourd'hui." : "Aucune commande."));
  const text =
    `<b>${todayOnly ? "Commandes du jour" : "10 dernières commandes"}</b>\n\n` +
    orders
      .map((o) => `<code>${o.orderNumber}</code> · ${escapeHtml(o.customerName)} · ${formatFCFA(o.total)} · ${orderStatusLabels[o.status] ?? o.status}`)
      .join("\n");
  const keyboard: Keyboard = orders.map((o) => [{ text: `Ouvrir ${o.orderNumber}`, callback_data: `ov:${o.orderNumber}` }]);
  await sendMessage(chatId, text, keyboard);
}

async function cmdStats(chatId: string) {
  const today = startOfToday();
  const d7 = new Date(today.getTime() - 6 * 86400000);
  const d30 = new Date(today.getTime() - 29 * 86400000);

  async function period(since: Date) {
    const [all, delivered, pending] = await Promise.all([
      prisma.order.count({ where: { createdAt: { gte: since }, status: { not: "CANCELLED" } } }),
      prisma.order.aggregate({ where: { createdAt: { gte: since }, status: "DELIVERED" }, _sum: { total: true }, _count: true }),
      prisma.order.count({ where: { createdAt: { gte: since }, status: "PENDING" } }),
    ]);
    return `${all} commande(s) · ${pending} en attente · ${delivered._count} livrée(s) = ${formatFCFA(delivered._sum.total ?? 0)}`;
  }

  const [a, b, c] = await Promise.all([period(today), period(d7), period(d30)]);
  await sendMessage(
    chatId,
    `📊 <b>Statistiques</b>\n(hors annulées ; chiffre d'affaires = commandes livrées)\n\n<b>Aujourd'hui</b>\n${a}\n\n<b>7 jours</b>\n${b}\n\n<b>30 jours</b>\n${c}`,
  );
}

async function cmdStock(chatId: string) {
  // Prisma ne compare pas deux colonnes : on filtre en mémoire sur les produits actifs.
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { name: true, stock: true, lowStockThreshold: true },
    orderBy: { stock: "asc" },
    take: 200,
  });
  const low = products.filter((p) => p.stock <= p.lowStockThreshold).slice(0, 20);
  if (low.length === 0) return void (await sendMessage(chatId, "✅ Aucun produit en stock bas."));
  await sendMessage(
    chatId,
    `⚠️ <b>Stock bas</b>\n\n` + low.map((p) => `• ${escapeHtml(p.name)} — <b>${p.stock}</b> (seuil ${p.lowStockThreshold})`).join("\n"),
  );
}

async function handleCallback(cb: TgCallback): Promise<void> {
  const message = cb.message;
  if (!message || message.chat.type !== "private") return void (await answerCallbackQuery(cb.id));
  const chatId = String(message.chat.id);
  if (!(await isAdmin(chatId))) return void (await answerCallbackQuery(cb.id, "Accès refusé."));

  const parts = (cb.data ?? "").split(":");
  const kind = parts[0];
  const orderNumber = kind === "st" ? parts[2] : parts[1];
  if (!orderNumber || !ORDER_NUMBER.test(orderNumber)) return void (await answerCallbackQuery(cb.id));

  let toast: string | undefined;
  let cancelAsk = false;

  if (kind === "st") {
    const code = parts[1] ?? "";
    if (code === "x") {
      cancelAsk = true;
    } else if (code === "n") {
      // simple retour à l'affichage normal
    } else {
      const to: OrderStatus | undefined = code === "X" ? "CANCELLED" : CODE_TO_STATUS[code];
      if (!to) return void (await answerCallbackQuery(cb.id));
      const result = await changeOrderStatus({
        orderNumber,
        to,
        actor: `telegram:${chatId}`,
        note: "Via Telegram",
      });
      toast = result.ok
        ? `${orderStatusLabels[to]} ✔`
        : result.reason === "NOT_FOUND"
          ? "Commande introuvable."
          : "Action déjà faite ou impossible. Affichage mis à jour.";
    }
  }

  // Dans tous les cas, on réaffiche l'état réel de la base.
  const order = await loadOrder(orderNumber);
  if (!order) return void (await answerCallbackQuery(cb.id, "Commande introuvable."));
  await answerCallbackQuery(cb.id, toast);
  const text = orderText(order);
  const keyboard = orderKeyboard(order.orderNumber, order.status, cancelAsk);
  if (kind === "ov") await sendMessage(chatId, text, keyboard);
  else await editMessageText(chatId, message.message_id, text, keyboard);
}