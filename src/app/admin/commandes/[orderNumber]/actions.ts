"use server";

import type { OrderStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/admin";
import { orderStatusLabels } from "@/lib/order-status";
import { changeOrderStatus } from "@/services/order-status.service";

const STATUSES = Object.keys(orderStatusLabels) as OrderStatus[];

export async function adminChangeStatusAction(formData: FormData) {
  const user = await requireRole("STAFF");
  const orderNumber = String(formData.get("orderNumber") ?? "");
  const to = STATUSES.find((s) => s === formData.get("to"));
  const path = `/admin/commandes/${encodeURIComponent(orderNumber)}`;
  if (!to) redirect(path);

  const result = await changeOrderStatus({ orderNumber, to, actor: `admin:${user.id}`, note: "Via l'administration" });
  revalidatePath(path);
  revalidatePath("/admin/commandes");
  redirect(result.ok ? `${path}?ok=1` : `${path}?erreur=1`);
}