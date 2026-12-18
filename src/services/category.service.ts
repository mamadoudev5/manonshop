import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import type { Category } from "@/types/product";

async function loadCategories(): Promise<Category[]> {
  try {
    const rows = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: [{ position: "asc" }, { name: "asc" }],
      select: { slug: true, name: true, description: true },
    });
    return rows.map((c) => ({ slug: c.slug, name: c.name, tagline: c.description ?? "" }));
  } catch (error) {
    console.error("[categories]", error instanceof Error ? error.message : error);
    return [];
  }
}

/** Categories actives pour le menu, le pied de page et les filtres. */
export const listCategories = unstable_cache(loadCategories, ["categories"], {
  revalidate: 300,
  tags: ["categories"],
});
