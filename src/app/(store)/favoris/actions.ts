"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { toggleFavorite } from "@/services/favorite.service";

export async function toggleFavoriteAction(formData: FormData) {
  const productId = formData.get("productId");
  const slug = formData.get("slug");
  if (typeof productId !== "string" || typeof slug !== "string") return;

  const productPath = `/produit/${encodeURIComponent(slug)}`;
  const session = await auth();
  if (!session?.user?.id) redirect(`/connexion?callbackUrl=${encodeURIComponent(productPath)}`);

  await toggleFavorite(session.user.id, productId);
  revalidatePath(productPath);
  revalidatePath("/favoris");
}