import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { handleUpdate, type TgUpdate } from "@/services/telegram-bot.service";

export const dynamic = "force-dynamic";

function validSecret(received: string | null): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expected || !received) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!validSecret(request.headers.get("x-telegram-bot-api-secret-token"))) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  try {
    const update = (await request.json()) as TgUpdate;
    await handleUpdate(update);
  } catch (error) {
    // On répond 200 pour que Telegram ne renvoie pas en boucle une mise à jour qui plante.
    console.error("[telegram] webhook", error instanceof Error ? error.message : error);
  }
  return NextResponse.json({ ok: true });
}