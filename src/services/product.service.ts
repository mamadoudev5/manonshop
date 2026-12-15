import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ProductInput } from "@/validators/product.schema";
import type { ProductSummary } from "@/types/product";

const PAGE_SIZE = 24;
const ADMIN_PAGE_SIZE = 20;
const NEW_DAYS = 14;
export const MAX_IMAGES = 6;

// ───────── Boutique (public) ─────────

const cardSelect = {
  id: true,
  slug: true,
  name: true,
  price: true,
  compareAtPrice: true,
  stock: true,
  createdAt: true,
  category: { select: { slug: true } },
  images: { select: { url: true }, orderBy: { position: "asc" }, take: 1 },
} satisfies Prisma.ProductSelect;

type CardRow = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;

function toSummary(p: CardRow): ProductSummary {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    oldPrice: p.compareAtPrice !== null && p.compareAtPrice > p.price ? p.compareAtPrice : undefined,
    category: p.category.slug,
    isNew: Date.now() - p.createdAt.getTime() < NEW_DAYS * 86_400_000,
    imageUrl: p.images[0]?.url ?? null,
    stock: p.stock,
  };
}

export type SortKey = "nouveautes" | "prix-asc" | "prix-desc";

const ORDER: Record<SortKey, Prisma.ProductOrderByWithRelationInput[]> = {
  nouveautes: [{ createdAt: "desc" }],
  "prix-asc": [{ price: "asc" }, { createdAt: "desc" }],
  "prix-desc": [{ price: "desc" }, { createdAt: "desc" }],
};

export async function listProducts(opts: {
  q?: string;
  category?: string;
  promo?: boolean;
  sort?: SortKey;
  page?: number;
}) {
  const term = opts.q?.trim();
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    ...(opts.category ? { category: { slug: opts.category } } : {}),
    // La validation impose ancien prix > prix : non nul veut donc dire "en promotion".
    ...(opts.promo ? { compareAtPrice: { not: null } } : {}),
    ...(term
      ? {
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { description: { contains: term, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const page = Math.max(1, Math.floor(opts.page ?? 1));
  const [total, rows] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      select: cardSelect,
      orderBy: ORDER[opts.sort ?? "nouveautes"],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  return { products: rows.map(toSummary), total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function latestProducts(count: number): Promise<ProductSummary[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true },
    select: cardSelect,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: count,
  });
  return rows.map(toSummary);
}

export function getProductBySlug(slug: string) {
  return prisma.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: { position: "asc" } },
    },
  });
}

export async function relatedProducts(categoryId: string, excludeId: string, count = 4) {
  const rows = await prisma.product.findMany({
    where: { isActive: true, categoryId, id: { not: excludeId } },
    select: cardSelect,
    orderBy: { createdAt: "desc" },
    take: count,
  });
  return rows.map(toSummary);
}

// ───────── Administration ─────────

export function listCategoryOptions() {
  return prisma.category.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
    orderBy: [{ position: "asc" }, { name: "asc" }],
  });
}

export async function adminListProducts(opts: { q?: string; page?: number }) {
  const term = opts.q?.trim();
  const where: Prisma.ProductWhereInput = term
    ? {
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { sku: { contains: term, mode: "insensitive" } },
        ],
      }
    : {};
  const page = Math.max(1, Math.floor(opts.page ?? 1));
  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: {
        category: { select: { name: true } },
        images: { select: { url: true }, orderBy: { position: "asc" }, take: 1 },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
    }),
  ]);
  return { products, total, page, pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)) };
}

export function getAdminProduct(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: { images: { orderBy: { position: "asc" } } },
  });
}

export type SaveResult =
  | { ok: true; id: string }
  | { ok: false; field: "slug" | "sku" | "categoryId" };

function toData(input: ProductInput) {
  return {
    name: input.name,
    slug: input.slug,
    description: input.description === "" ? null : input.description,
    price: input.price,
    compareAtPrice: input.compareAtPrice,
    sku: input.sku === null || input.sku === "" ? null : input.sku,
    stock: input.stock,
    lowStockThreshold: input.lowStockThreshold,
    categoryId: input.categoryId,
    isActive: input.isActive,
    isFeatured: input.isFeatured,
  };
}

function toSaveError(error: unknown): SaveResult {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return { ok: false, field: String(error.meta?.target).includes("sku") ? "sku" : "slug" };
    }
    if (error.code === "P2003") return { ok: false, field: "categoryId" };
  }
  throw error;
}

export async function createProduct(input: ProductInput): Promise<SaveResult> {
  try {
    const product = await prisma.product.create({ data: toData(input), select: { id: true } });
    return { ok: true, id: product.id };
  } catch (error) {
    return toSaveError(error);
  }
}

export async function updateProduct(id: string, input: ProductInput): Promise<SaveResult> {
  try {
    await prisma.product.update({ where: { id }, data: toData(input), select: { id: true } });
    return { ok: true, id };
  } catch (error) {
    return toSaveError(error);
  }
}

/** Supprime un produit jamais commandé ; sinon le désactive (l'historique des commandes doit rester intact). */
export async function removeProduct(id: string): Promise<{ result: "DELETED" | "DEACTIVATED"; imageUrls: string[] }> {
  const product = await prisma.product.findUnique({
    where: { id },
    select: { images: { select: { url: true } }, _count: { select: { orderItems: true } } },
  });
  if (!product) return { result: "DELETED", imageUrls: [] };

  if (product._count.orderItems > 0) {
    await prisma.product.update({ where: { id }, data: { isActive: false, isFeatured: false } });
    return { result: "DEACTIVATED", imageUrls: [] };
  }
  await prisma.product.delete({ where: { id } });
  return { result: "DELETED", imageUrls: product.images.map((i) => i.url) };
}

// ───────── Images ─────────

export function countImages(productId: string) {
  return prisma.productImage.count({ where: { productId } });
}

export async function addProductImages(productId: string, urls: string[], alt: string) {
  const last = await prisma.productImage.findFirst({
    where: { productId },
    orderBy: { position: "desc" },
    select: { position: true },
  });
  const start = (last?.position ?? -1) + 1;
  await prisma.productImage.createMany({
    data: urls.map((url, i) => ({ productId, url, alt, position: start + i })),
  });
}

/** Supprime une image du produit et renvoie son adresse (pour la retirer du stockage). */
export async function removeProductImage(productId: string, imageId: string): Promise<string | null> {
  const image = await prisma.productImage.findFirst({ where: { id: imageId, productId } });
  if (!image) return null;
  await prisma.productImage.delete({ where: { id: image.id } });
  return image.url;
}

export async function makeMainImage(productId: string, imageId: string) {
  const first = await prisma.productImage.findFirst({
    where: { productId },
    orderBy: { position: "asc" },
    select: { position: true },
  });
  if (!first) return;
  await prisma.productImage.updateMany({ where: { id: imageId, productId }, data: { position: first.position - 1 } });
}

/** Produits visibles pour une liste d'identifiants, dans le même ordre (pour les favoris). */
export async function productsByIds(ids: string[]): Promise<ProductSummary[]> {
  if (ids.length === 0) return [];
  const rows = await prisma.product.findMany({ where: { id: { in: ids }, isActive: true }, select: cardSelect });
  const byId = new Map(rows.map((row) => [row.id, toSummary(row)]));
  return ids.flatMap((id) => {
    const product = byId.get(id);
    return product ? [product] : [];
  });
}

/** Produits « mis en avant » depuis l'admin (case « Mis en avant sur l'accueil »). Utilisé par l'accueil. */
export async function featuredProducts(count: number): Promise<ProductSummary[]> {
  const rows = await prisma.product.findMany({
    where: { isActive: true, isFeatured: true },
    select: cardSelect,
    orderBy: { updatedAt: "desc" },
    take: count,
  });
  return rows.map(toSummary);
}