"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/admin";
import { logEvent } from "@/lib/audit";
import { deleteBlobs, isBlobConfigured, uploadProductImage } from "@/lib/blob";
import { slugify } from "@/lib/utils";
import {
  addProductImages,
  countImages,
  createProduct,
  makeMainImage,
  MAX_IMAGES,
  removeProduct,
  removeProductImage,
  updateProduct,
} from "@/services/product.service";
import type { FormState } from "@/types/form";
import { productSchema } from "@/validators/product.schema";

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

function refreshShop(slug?: string) {
  revalidatePath("/");
  revalidatePath("/boutique");
  if (slug) revalidatePath(`/produit/${slug}`);
}

/** Envoie les photos choisies. Renvoie les messages d'erreur (liste vide si tout va bien). */
async function handleImages(productId: string, name: string, files: File[]): Promise<string[]> {
  if (files.length === 0) return [];
  if (!isBlobConfigured()) {
    return ["Le stockage d'images n'est pas encore configuré (BLOB_READ_WRITE_TOKEN manquant)."];
  }

  const errors: string[] = [];
  const room = MAX_IMAGES - (await countImages(productId));
  if (room <= 0) return [`Maximum ${MAX_IMAGES} photos par produit.`];
  if (files.length > room) errors.push(`Seules ${room} photo(s) ont pu être ajoutées (maximum ${MAX_IMAGES}).`);

  const urls: string[] = [];
  for (const file of files.slice(0, room)) {
    const result = await uploadProductImage(file);
    if (result.ok) urls.push(result.url);
    else errors.push(result.error);
  }
  if (urls.length > 0) await addProductImages(productId, urls, name);
  return errors;
}

export async function saveProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireRole("STAFF");

  const id = text(formData, "id");
  const name = text(formData, "name");
  const raw = {
    name,
    slug: text(formData, "slug").trim() || slugify(name),
    description: text(formData, "description"),
    price: text(formData, "price"),
    compareAtPrice: text(formData, "compareAtPrice").trim() === "" ? null : text(formData, "compareAtPrice"),
    sku: text(formData, "sku").trim() === "" ? null : text(formData, "sku"),
    stock: text(formData, "stock") || "0",
    lowStockThreshold: text(formData, "lowStockThreshold") || "5",
    categoryId: text(formData, "categoryId"),
    isActive: formData.get("isActive") === "on",
    isFeatured: formData.get("isFeatured") === "on",
  };

  const values: Record<string, string> = {
    name: raw.name,
    slug: text(formData, "slug"),
    description: raw.description,
    price: raw.price,
    compareAtPrice: text(formData, "compareAtPrice"),
    sku: text(formData, "sku"),
    stock: raw.stock,
    lowStockThreshold: raw.lowStockThreshold,
    categoryId: raw.categoryId,
    isActive: raw.isActive ? "on" : "",
    isFeatured: raw.isFeatured ? "on" : "",
  };

  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, values };

  const saved = id ? await updateProduct(id, parsed.data) : await createProduct(parsed.data);
  if (!saved.ok) {
    const messages = {
      slug: "Cette adresse (slug) est déjà utilisée par un autre produit.",
      sku: "Ce code (SKU) est déjà utilisé par un autre produit.",
      categoryId: "Cette catégorie n'existe plus.",
    } as const;
    return { fieldErrors: { [saved.field]: [messages[saved.field]] }, values };
  }

  await logEvent({
    userId: user.id,
    action: id ? "product_updated" : "product_created",
    entity: "product",
    entityId: saved.id,
  });

  const files = formData
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0);
  const imageErrors = await handleImages(saved.id, parsed.data.name, files);

  refreshShop(parsed.data.slug);
  revalidatePath("/admin/produits");
  revalidatePath(`/admin/produits/${saved.id}`);

  if (!id) redirect(`/admin/produits/${saved.id}?cree=1${imageErrors.length ? "&images=echec" : ""}`);

  if (imageErrors.length > 0) {
    return { error: `Produit enregistré, mais : ${imageErrors.join(" ")}` };
  }
  return { success: "Produit enregistré." };
}

export async function deleteImageAction(formData: FormData) {
  await requireRole("STAFF");
  const productId = text(formData, "productId");
  const url = await removeProductImage(productId, text(formData, "imageId"));
  if (url) await deleteBlobs([url]);
  revalidatePath(`/admin/produits/${productId}`);
  refreshShop();
}

export async function makeMainImageAction(formData: FormData) {
  await requireRole("STAFF");
  const productId = text(formData, "productId");
  await makeMainImage(productId, text(formData, "imageId"));
  revalidatePath(`/admin/produits/${productId}`);
  refreshShop();
}

export async function deleteProductAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const id = text(formData, "id");
  const { result, imageUrls } = await removeProduct(id);
  await deleteBlobs(imageUrls);
  await logEvent({
    userId: user.id,
    action: result === "DELETED" ? "product_deleted" : "product_deactivated",
    entity: "product",
    entityId: id,
  });
  refreshShop();
  revalidatePath("/admin/produits");
  redirect(`/admin/produits?msg=${result === "DELETED" ? "supprime" : "desactive"}`);
}