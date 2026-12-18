import { prisma } from "@/lib/prisma";

export type Suggestion = { slug: string; name: string; price: number; imageUrl: string | null };

export const MIN_QUERY = 2;
export const MAX_QUERY = 60;

/** Suggestions rapides : les noms commençant par la saisie passent avant les autres correspondances. */
export async function suggestProducts(raw: string, limit = 6): Promise<Suggestion[]> {
  const term = raw.trim().slice(0, MAX_QUERY);
  if (term.length < MIN_QUERY) return [];

  const rows = await prisma.product.findMany({
    where: { isActive: true, name: { contains: term, mode: "insensitive" } },
    select: {
      slug: true,
      name: true,
      price: true,
      images: { select: { url: true }, orderBy: { position: "asc" }, take: 1 },
    },
    take: limit * 3,
  });

  const lower = term.toLowerCase();
  return rows
    .sort(
      (a, b) =>
        Number(!a.name.toLowerCase().startsWith(lower)) - Number(!b.name.toLowerCase().startsWith(lower)) ||
        a.name.localeCompare(b.name, "fr"),
    )
    .slice(0, limit)
    .map((p) => ({ slug: p.slug, name: p.name, price: p.price, imageUrl: p.images[0]?.url ?? null }));
}
