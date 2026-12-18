import { NextResponse } from "next/server";
import { MAX_QUERY, MIN_QUERY, suggestProducts } from "@/services/search.service";

export const dynamic = "force-dynamic";

const hits = new Map<string, { count: number; reset: number }>();

function tooMany(ip: string): boolean {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [key, value] of hits) if (value.reset < now) hits.delete(key);
  }
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + 10_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 30;
}

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (tooMany(ip)) return NextResponse.json({ results: [] }, { status: 429 });

  const q = new URL(request.url).searchParams.get("q") ?? "";
  if (q.trim().length < MIN_QUERY || q.length > MAX_QUERY * 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await suggestProducts(q);
    return NextResponse.json(
      { results },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch (error) {
    console.error("[search]", error instanceof Error ? error.message : error);
    return NextResponse.json({ results: [] }, { status: 500 });
  }
}
