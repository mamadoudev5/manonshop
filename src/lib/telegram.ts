const API = "https://api.telegram.org";

export type InlineButton = { text: string; callback_data: string };
export type Keyboard = InlineButton[][];

export function isTelegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

/** Échappe le texte venant des clients avant de l'envoyer en mode HTML. */
export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

type TgResponse<T> = { ok: boolean; result?: T; description?: string };

async function call<T>(method: string, body: Record<string, unknown>): Promise<T | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(`${API}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as TgResponse<T>;
    if (!data.ok) {
      // "message is not modified" arrive quand on rafraîchit un message identique : sans gravité.
      if (!data.description?.includes("not modified")) console.error(`[telegram] ${method}: ${data.description}`);
      return null;
    }
    return data.result ?? null;
  } catch (error) {
    console.error(`[telegram] ${method} a échoué`, error instanceof Error ? error.message : error);
    return null;
  }
}

export async function sendMessage(chatId: string | number, text: string, keyboard?: Keyboard) {
  return call<{ message_id: number }>("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    ...(keyboard ? { reply_markup: { inline_keyboard: keyboard } } : {}),
  });
}

export async function editMessageText(chatId: string | number, messageId: number, text: string, keyboard?: Keyboard) {
  return call("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    reply_markup: { inline_keyboard: keyboard ?? [] },
  });
}

export async function answerCallbackQuery(id: string, text?: string) {
  return call("answerCallbackQuery", { callback_query_id: id, ...(text ? { text, show_alert: false } : {}) });
}

export async function setWebhook(url: string, secret: string) {
  return call("setWebhook", {
    url,
    secret_token: secret,
    allowed_updates: ["message", "callback_query"],
    drop_pending_updates: true,
  });
}