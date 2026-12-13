"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { placeOrder } from "@/services/order.service";
import type { FormState } from "@/types/form";
import { checkoutSchema } from "@/validators/order.schema";

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};
const orNull = (value: string) => (value.trim() === "" ? null : value);

export async function placeOrderAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values: Record<string, string> = {
    customerName: text(formData, "customerName"),
    customerPhone: text(formData, "customerPhone"),
    customerEmail: text(formData, "customerEmail"),
    deliveryZoneId: text(formData, "deliveryZoneId"),
    neighborhood: text(formData, "neighborhood"),
    details: text(formData, "details"),
    notes: text(formData, "notes"),
  };

  const parsed = checkoutSchema.safeParse({
    idempotencyKey: text(formData, "idempotencyKey"),
    customerName: values.customerName,
    customerPhone: values.customerPhone,
    customerEmail: orNull(values.customerEmail ?? ""),
    deliveryZoneId: values.deliveryZoneId,
    neighborhood: orNull(values.neighborhood ?? ""),
    details: values.details,
    notes: orNull(values.notes ?? ""),
    cart: text(formData, "cart"),
  });
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      fieldErrors,
      error: fieldErrors.cart?.[0] ?? fieldErrors.idempotencyKey?.[0],
      values,
    };
  }

  // Commande possible sans compte. Si le client est connecté, on la rattache à son compte.
  const session = await auth();
  const user = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, isActive: true } })
    : null;
  const userId = user?.isActive ? user.id : null;

  const result = await placeOrder(parsed.data, userId);
  if (!result.ok) return { error: result.message, values };

  // Permet à ce navigateur (et à lui seul) de revoir la confirmation, même sans compte.
  (await cookies()).set("ms_last_order", result.orderNumber, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60,
    path: "/commande",
  });
  redirect("/commande/confirmation");
}