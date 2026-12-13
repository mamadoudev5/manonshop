import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function isFavorite(userId: string, productId: string): Promise<boolean> {
  return (await prisma.favorite.count({ where: { userId, productId } })) > 0;
}

/** Ajoute ou retire un favori. Renvoie true si le produit est maintenant en favori. */
export async function toggleFavorite(userId: string, productId: string): Promise<boolean> {
  const product = await prisma.product.findFirst({ where: { id: productId, isActive: true }, select: { id: true } });
  if (!product) return false;

  const existing = await prisma.favorite.findUnique({ where: { userId_productId: { userId, productId } } });
  if (existing) {
    await prisma.favorite.deleteMany({ where: { id: existing.id } });
    return false;
  }
  try {
    await prisma.favorite.create({ data: { userId, productId } });
  } catch (error) {
    // Double clic : le favori existe déjà, c'est le résultat voulu.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
  }
  return true;
}

export async function listFavoriteProductIds(userId: string): Promise<string[]> {
  const rows = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { productId: true },
    take: 100,
  });
  return rows.map((r) => r.productId);
}