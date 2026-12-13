import { prisma } from "@/lib/prisma";
import type { CartItem, PricedLine } from "@/types/cart";

/** Relit en base les produits d'un panier (prix, stock, photo). Les produits masqués ou supprimés sont signalés. */
export async function priceCart(items: CartItem[]): Promise<{ lines: PricedLine[]; missingIds: string[] }> {
  const ids = [...new Set(items.map((i) => i.productId))];
  if (ids.length === 0) return { lines: [], missingIds: [] };

  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
    select: {
      id: true,
      slug: true,
      name: true,
      price: true,
      stock: true,
      images: { select: { url: true }, orderBy: { position: "asc" }, take: 1 },
    },
  });

  const found = new Set(products.map((p) => p.id));
  return {
    lines: products.map((p) => ({
      productId: p.id,
      slug: p.slug,
      name: p.name,
      imageUrl: p.images[0]?.url ?? null,
      unitPrice: p.price,
      stock: p.stock,
    })),
    missingIds: ids.filter((id) => !found.has(id)),
  };
}