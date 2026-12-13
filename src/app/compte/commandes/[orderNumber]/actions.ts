"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { changeOrderStatus } from "@/services/order-status.service";

export async function cancelOrderAction(formData: FormData) {
  const user = await requireUser();
  const value = formData.get("orderNumber");
  const orderNumber = typeof value === "string" ? value : "";
  const path = `/compte/commandes/${encodeURIComponent(orderNumber)}`;

  const order = await prisma.order.findUnique({ where: { orderNumber }, select: { userId: true, status: true } });
  // Seul le propriétaire peut annuler, et seulement tant que l'équipe n'a pas confirmé.
  if (!order || order.userId !== user.id) redirect("/compte/commandes");
  if (order.status !== "PENDING") redirect(`${path}?annulation=impossible`);

  await changeOrderStatus({ orderNumber, to: "CANCELLED", actor: `user:${user.id}`, note: "Annulée par le client" });
  revalidatePath(path);
  revalidatePath("/compte/commandes");
  redirect(`${path}?annulee=1`);
}