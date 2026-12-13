/**
 * Enregistre le webhook Telegram.
 *   npx tsx scripts/telegram-webhook.ts set https://manonshop.vercel.app
 *   npx tsx scripts/telegram-webhook.ts info
 *   npx tsx scripts/telegram-webhook.ts delete
 */
import { readFileSync } from "node:fs";

function loadEnv() {
  try {
    for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && m[1] && process.env[m[1]] === undefined) process.env[m[1]] = (m[2] ?? "").replace(/^["']|["']$/g, "");
    }
  } catch {
    /* pas de .env : on utilise l'environnement */
  }
}

async function api(method: string, body?: Record<string, unknown>) {
  const res = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  return (await res.json()) as { ok: boolean; description?: string; result?: unknown };
}

async function main() {
  loadEnv();
  const [action, base] = process.argv.slice(2);
  if (!process.env.TELEGRAM_BOT_TOKEN) throw new Error("TELEGRAM_BOT_TOKEN manquant dans .env");

  if (action === "set") {
    const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (!secret || !/^[A-Za-z0-9_-]{1,256}$/.test(secret)) throw new Error("TELEGRAM_WEBHOOK_SECRET manquant ou invalide (lettres, chiffres, _ et - seulement)");
    if (!base?.startsWith("https://")) throw new Error("Donnez l'adresse du site en https, ex. https://manonshop.vercel.app");
    const url = `${base.replace(/\/$/, "")}/api/telegram/webhook`;
    const r = await api("setWebhook", { url, secret_token: secret, allowed_updates: ["message", "callback_query"], drop_pending_updates: true });
    console.log(r.ok ? `OK : webhook enregistré sur ${url}` : `ERREUR : ${r.description}`);
  } else if (action === "info") {
    const r = await api("getWebhookInfo");
    console.log(JSON.stringify(r.result, null, 2));
  } else if (action === "delete") {
    const r = await api("deleteWebhook");
    console.log(r.ok ? "Webhook supprimé" : `ERREUR : ${r.description}`);
  } else {
    console.log("Usage : set <https://site> | info | delete");
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});