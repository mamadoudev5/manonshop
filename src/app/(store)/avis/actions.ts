"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { countRecent, logEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { submitReview } from "@/services/review.service";
import { notifyNewReview } from "@/services/telegram-notify.service";
import type { FormState } from "@/types/form";
import { reviewSchema } from "@/validators/review.schema";

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

export async function submitReviewAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const sessionUser = await requireUser();
  const user = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: { id: true, isActive: true },
  });
  if (!user?.isActive) return { error: "Votre compte est désactivé." };

  const slug = text(formData, "slug");
  const values = {
    comment: text(formData, "comment"),
    rating: text(formData, "rating"),
  };
  const parsed = reviewSchema.safeParse({
    productId: text(formData, "productId"),
    rating: values.rating,
    comment: values.comment,
  });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors, values };
  }

  if (
    (await countRecent("review_submit", user.id, 24 * 60 * 60 * 1000)) >= 10
  ) {
    return {
      error: "Trop d'avis envoyés aujourd'hui. Réessayez demain.",
      values,
    };
  }
  await logEvent({
    userId: user.id,
    action: "review_submit",
    entity: "user",
    entityId: user.id,
  });

  const result = await submitReview(user.id, parsed.data);
  if (!result.ok) return { error: result.message, values };

  after(() => notifyNewReview(parsed.data.productId, parsed.data.rating));
  revalidatePath(`/produit/${slug}`);
  return {
    success: "Merci ! Votre avis sera publié après vérification par notre équipe.",
  };
}
