"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/admin";
import { logEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { zoneSchema } from "@/validators/admin.schema";

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v : "";
};
const back = (qs: string): never => redirect(`/admin/livraison?${qs}`);

function parseZone(formData: FormData) {
  return zoneSchema.safeParse({
    name: text(formData, "name"),
    fee: text(formData, "fee"),
    freeAbove: text(formData, "freeAbove"),
    estimatedDays: text(formData, "estimatedDays"),
  });
}
const firstError = (e: { error: { flatten: () => { fieldErrors: Record<string, string[] | undefined> } } }) =>
  Object.values(e.error.flatten().fieldErrors).flat()[0] ?? "Données invalides.";

export async function createZoneAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const parsed = parseZone(formData);
  if (!parsed.success) return back(new URLSearchParams({ erreur: firstError(parsed) }).toString());
  if (await prisma.deliveryZone.findUnique({ where: { name: parsed.data.name }, select: { id: true } })) {
    return back(new URLSearchParams({ erreur: "Une zone porte déjà ce nom." }).toString());
  }
  const zone = await prisma.deliveryZone.create({ data: parsed.data });
  await logEvent({ userId: user.id, action: "zone_create", entity: "zone", entityId: zone.id });
  revalidatePath("/admin/livraison");
  revalidatePath("/commande");
  back("ok=1");
}

export async function updateZoneAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const id = text(formData, "id");
  const parsed = parseZone(formData);
  if (!parsed.success) return back(new URLSearchParams({ erreur: firstError(parsed) }).toString());
  const clash = await prisma.deliveryZone.findFirst({ where: { name: parsed.data.name, id: { not: id } }, select: { id: true } });
  if (clash) return back(new URLSearchParams({ erreur: "Une autre zone porte déjà ce nom." }).toString());
  await prisma.deliveryZone.updateMany({ where: { id }, data: parsed.data });
  await logEvent({ userId: user.id, action: "zone_update", entity: "zone", entityId: id });
  revalidatePath("/admin/livraison");
  revalidatePath("/commande");
  back("ok=1");
}

export async function toggleZoneAction(formData: FormData) {
  const user = await requireRole("ADMIN");
  const id = text(formData, "id");
  const zone = await prisma.deliveryZone.findUnique({ where: { id }, select: { isActive: true } });
  if (zone) {
    await prisma.deliveryZone.update({ where: { id }, data: { isActive: !zone.isActive } });
    await logEvent({ userId: user.id, action: "zone_toggle", entity: "zone", entityId: id });
  }
  revalidatePath("/admin/livraison");
  revalidatePath("/commande");
  back("ok=1");
}