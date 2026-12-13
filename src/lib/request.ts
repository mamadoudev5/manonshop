import { headers } from "next/headers";

/** Adresse IP du visiteur (fournie par Vercel). Sert uniquement à limiter les abus. */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}