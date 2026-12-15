"use server";

import type { Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/admin";
import { logEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";

const ROLES: Role[] = ["CUSTOMER", "STAFF", "ADMIN", "SUPER_ADMIN"];
const back = (qs: string): never => redirect(`/admin/utilisateurs?${qs}`);
const fail = (m: string): never => back(new URLSearchParams({ erreur: m }).toString());

/** Seul un SUPER_ADMIN gère les comptes. Il ne peut modifier ni son propre rôle ni son propre état. */
export async function updateUserAction(formData: FormData) {
  const actor = await requireRole("SUPER_ADMIN");
  const id = String(formData.get("id") ?? "");
  const role = ROLES.find((r) => r === formData.get("role"));
  const isActive = formData.get("isActive") === "on";

  if (!role) return fail("Rôle invalide.");
  if (id === actor.id) return fail("Vous ne pouvez pas modifier votre propre compte ici.");

  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!target) return fail("Utilisateur introuvable.");

  await prisma.user.update({ where: { id }, data: { role, isActive } });
  await logEvent({
    userId: actor.id,
    action: "user_update",
    entity: "user",
    entityId: id,
    metadata: { from: target.role, to: role, isActive },
  });
  revalidatePath("/admin/utilisateurs");
  back("ok=1");
}