"use server";

import type { ReviewStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/admin";
import { logEvent } from "@/lib/audit";
import {
  deleteReview,
  setReviewStatus,
} from "@/services/review.service";

const STATUSES: ReviewStatus[] = ["PENDING", "APPROVED", "REJECTED"];

export async function moderateReviewAction(formData: FormData) {
  const user = await requireRole("STAFF");
  const id = String(formData.get("id") ?? "");
  const to = String(formData.get("to") ?? "");
  const back = String(formData.get("back") ?? "PENDING");

  let slug: string | null = null;
  if (to === "DELETE") {
    slug = await deleteReview(id);
  } else {
    const status = STATUSES.find((s) => s === to);
    if (status) slug = await setReviewStatus(id, status);
  }
  await logEvent({
    userId: user.id,
    action: "review_moderate",
    entity: "review",
    entityId: id,
    metadata: { to },
  });
  if (slug) revalidatePath(`/produit/${slug}`);
  revalidatePath("/admin/avis");
  redirect(
    `/admin/avis?statut=${STATUSES.find((s) => s === back) ?? "PENDING"}`,
  );
}
