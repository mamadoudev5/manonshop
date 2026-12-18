"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/admin";
import { logEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/utils";
import { categorySchema } from "@/validators/admin.schema";

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};
const back = (qs: string): never => redirect(`/admin/categories?${qs}`);
const fail = (message: string): never => back(new URLSearchParams({ erreur: message }).toString());

function parse(formData: FormData) {
  const name = text(formData, "name");
  return categorySchema.safeParse({
    name,
    slug: text(formData, "slug").trim() === "" ? slugify(name) : text(formData, "slug"),
    position: text(formData, "position") || "0",
  });
}

function refresh() {
  revalidateTag("categories");
  revalidatePath("/admin/categories");
  revalidatePath("/boutique");
  revalidatePath("/");
}

export async function createCategoryAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const parsed = parse(formData);
  if (!parsed.success) return fail(Object.values(parsed.error.flatten().fieldErrors).flat()[0] ?? "Données invalides.");
  if (await prisma.category.findUnique({ where: { slug: parsed.data.slug }, select: { id: true } })) return fail("Cette adresse existe déjà.");
  const category = await prisma.category.create({ data: parsed.data });
  await logEvent({ userId: user.id, action: "category_create", entity: "category", entityId: category.id });
  refresh();
  back("ok=1");
}

export async function updateCategoryAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const id = text(formData, "id");
  const parsed = parse(formData);
  if (!parsed.success) return fail(Object.values(parsed.error.flatten().fieldErrors).flat()[0] ?? "Données invalides.");
  const clash = await prisma.category.findFirst({ where: { slug: parsed.data.slug, id: { not: id } }, select: { id: true } });
  if (clash) return fail("Cette adresse existe déjà.");
  await prisma.category.updateMany({ where: { id }, data: parsed.data });
  await logEvent({ userId: user.id, action: "category_update", entity: "category", entityId: id });
  refresh();
  back("ok=1");
}

export async function toggleCategoryAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const id = text(formData, "id");
  const c = await prisma.category.findUnique({ where: { id }, select: { isActive: true } });
  if (c) {
    await prisma.category.update({ where: { id }, data: { isActive: !c.isActive } });
    await logEvent({ userId: user.id, action: "category_toggle", entity: "category", entityId: id });
  }
  refresh();
  back("ok=1");
}

export async function deleteCategoryAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const id = text(formData, "id");
  // La suppression est refusée par la base si des produits y sont rattachés : on vérifie avant.
  if ((await prisma.product.count({ where: { categoryId: id } })) > 0) {
    return fail("Cette catégorie contient des produits. Déplacez-les ou désactivez la catégorie.");
  }
  await prisma.category.deleteMany({ where: { id } });
  await logEvent({ userId: user.id, action: "category_delete", entity: "category", entityId: id });
  refresh();
  back("ok=1");
}