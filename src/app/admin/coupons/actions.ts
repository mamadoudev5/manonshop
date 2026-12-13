"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/admin";
import { logEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { couponSchema } from "@/validators/admin.schema";

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};
const back = (qs: string): never => redirect(`/admin/coupons?${qs}`);

export async function createCouponAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const parsed = couponSchema.safeParse({
    code: text(formData, "code"),
    type: text(formData, "type"),
    value: text(formData, "value"),
    minOrderAmount: text(formData, "minOrderAmount"),
    maxUses: text(formData, "maxUses"),
    startsAt: text(formData, "startsAt"),
    endsAt: text(formData, "endsAt"),
  });
  if (!parsed.success) {
    const first = Object.values(parsed.error.flatten().fieldErrors).flat()[0] ?? "Données invalides.";
    return back(new URLSearchParams({ erreur: first }).toString());
  }
  if (await prisma.coupon.findUnique({ where: { code: parsed.data.code }, select: { id: true } })) {
    return back(new URLSearchParams({ erreur: "Ce code existe déjà." }).toString());
  }
  const coupon = await prisma.coupon.create({ data: parsed.data });
  await logEvent({ userId: user.id, action: "coupon_create", entity: "coupon", entityId: coupon.id });
  revalidatePath("/admin/coupons");
  back("ok=1");
}

export async function toggleCouponAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const id = text(formData, "id");
  const coupon = await prisma.coupon.findUnique({ where: { id }, select: { isActive: true } });
  if (coupon) {
    await prisma.coupon.update({ where: { id }, data: { isActive: !coupon.isActive } });
    await logEvent({ userId: user.id, action: "coupon_toggle", entity: "coupon", entityId: id });
  }
  revalidatePath("/admin/coupons");
  back("ok=1");
}

export async function deleteCouponAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const id = text(formData, "id");
  // Les commandes passées gardent leur code (couponCode) ; le lien est simplement détaché.
  await prisma.coupon.deleteMany({ where: { id } });
  await logEvent({ userId: user.id, action: "coupon_delete", entity: "coupon", entityId: id });
  revalidatePath("/admin/coupons");
  back("ok=1");
}