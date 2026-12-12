import type { Role } from "@prisma/client";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const RANK: Record<Role, number> = { CUSTOMER: 0, STAFF: 1, ADMIN: 2, SUPER_ADMIN: 3 };

export function hasRole(role: Role, minimum: Role): boolean {
  return RANK[role] >= RANK[minimum];
}

/**
 * Réserve une page ou une action à l'équipe. Le rôle est relu en base à chaque fois :
 * le jeton de session peut dater de 30 jours et ne doit pas suffire à lui seul.
 * Les non-autorisés voient une page 404 (on ne révèle pas que /admin existe).
 */
export async function requireRole(minimum: Role = "STAFF") {
  const session = await auth();
  if (!session?.user?.id) redirect("/connexion?callbackUrl=%2Fadmin");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });
  if (!user || !user.isActive || !hasRole(user.role, minimum)) notFound();
  return user;
}