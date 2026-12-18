import type { ReviewStatus } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ReviewInput } from "@/validators/review.schema";

/** "Awa Traore" devient "Awa T." : on n'affiche jamais le nom complet. */
export function reviewerName(name: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  const first = parts[0];
  if (!first) return "Client";
  const last = parts.length > 1 ? parts[parts.length - 1] : undefined;
  return last ? `${first} ${last.charAt(0).toUpperCase()}.` : first;
}

export type ReviewEligibility =
  | "guest"
  | "not_purchased"
  | "can_review"
  | "pending"
  | "approved"
  | "rejected";

/** Seul un client dont une commande contenant ce produit est LIVREE peut donner un avis (une seule fois). */
export async function reviewEligibility(
  userId: string | null,
  productId: string,
): Promise<ReviewEligibility> {
  if (!userId) return "guest";
  const existing = await prisma.review.findUnique({
    where: { productId_userId: { productId, userId } },
    select: { status: true },
  });
  if (existing) {
    return existing.status === "APPROVED"
      ? "approved"
      : existing.status === "PENDING"
        ? "pending"
        : "rejected";
  }
  const bought = await prisma.orderItem.count({
    where: { productId, order: { userId, status: "DELIVERED" } },
  });
  return bought > 0 ? "can_review" : "not_purchased";
}

export async function productReviews(productId: string, take = 10) {
  const where = { productId, status: "APPROVED" as const };
  const [rows, agg] = await Promise.all([
    prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      select: {
        id: true,
        rating: true,
        comment: true,
        createdAt: true,
        user: { select: { name: true } },
      },
    }),
    prisma.review.aggregate({ where, _avg: { rating: true }, _count: true }),
  ]);
  return {
    reviews: rows.map((r) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      author: reviewerName(r.user.name),
    })),
    average: agg._avg.rating ?? 0,
    count: agg._count,
  };
}

export type SubmitResult = { ok: true } | { ok: false; message: string };

export async function submitReview(
  userId: string,
  input: ReviewInput,
): Promise<SubmitResult> {
  const state = await reviewEligibility(userId, input.productId);
  if (state === "not_purchased") {
    return {
      ok: false,
      message: "Vous pouvez donner votre avis après avoir reçu ce produit.",
    };
  }
  if (state !== "can_review") {
    return {
      ok: false,
      message: "Vous avez déjà donné votre avis sur ce produit.",
    };
  }
  try {
    await prisma.review.create({
      data: {
        productId: input.productId,
        userId,
        rating: input.rating,
        comment: input.comment,
        status: "PENDING",
      },
    });
    return { ok: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        ok: false,
        message: "Vous avez déjà donné votre avis sur ce produit.",
      };
    }
    throw error;
  }
}

const ADMIN_PAGE_SIZE = 20;

export async function listReviewsAdmin(status: ReviewStatus, page: number) {
  const where = { status };
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
      include: {
        product: { select: { name: true, slug: true } },
        user: { select: { name: true, email: true } },
      },
    }),
    prisma.review.count({ where }),
  ]);
  return {
    reviews,
    total,
    pages: Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE)),
  };
}

export async function countReviewsByStatus() {
  const rows = await prisma.review.groupBy({ by: ["status"], _count: true });
  const counts: Record<ReviewStatus, number> = {
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
  };
  for (const r of rows) counts[r.status] = r._count;
  return counts;
}

export async function setReviewStatus(
  id: string,
  status: ReviewStatus,
): Promise<string | null> {
  const review = await prisma.review.findUnique({
    where: { id },
    select: { product: { select: { slug: true } } },
  });
  if (!review) return null;
  await prisma.review.update({ where: { id }, data: { status } });
  return review.product.slug;
}

export async function deleteReview(id: string): Promise<string | null> {
  const review = await prisma.review.findUnique({
    where: { id },
    select: { product: { select: { slug: true } } },
  });
  if (!review) return null;
  await prisma.review.delete({ where: { id } });
  return review.product.slug;
}
