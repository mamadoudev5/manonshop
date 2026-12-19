"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { auth } from "@/lib/auth";
import { countRecent, logEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { clientIp } from "@/lib/request";
import { whatsappNumber } from "@/lib/whatsapp";
import { priceCart } from "@/services/cart.service";
import { evaluateCoupon, findCoupon, normalizeCouponCode } from "@/services/coupon.service";
import { placeOrder } from "@/services/order.service";
import { notifyNewOrder } from "@/services/telegram-notify.service";
import type { CartItem } from "@/types/cart";
import type { FormState } from "@/types/form";
import { cartSchema, checkoutSchema } from "@/validators/order.schema";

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
    couponCode: text(formData, "couponCode"),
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
    couponCode: orNull(values.couponCode ?? ""),
    cart: text(formData, "cart"),
  });
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      fieldErrors,
      error: fieldErrors.cart?.[0] ?? fieldErrors.idempotencyKey?.[0] ?? fieldErrors.couponCode?.[0],
      values,
    };
  }

  // Commande possible sans compte. Si le client est connecté, on la rattache à son compte.
  const session = await auth();
  const user = session?.user?.id
    ? await prisma.user.findUnique({ where: { id: session.user.id }, select: { id: true, isActive: true } })
    : null;
  const userId = user?.isActive ? user.id : null;

  // Bouton « Commander par WhatsApp » : même commande, enregistrée comme venant de WhatsApp.
  const channel = text(formData, "channel") === "whatsapp" && whatsappNumber() !== null ? "whatsapp" : "web";

  const result = await placeOrder(parsed.data, userId, channel);
  if (!result.ok) return { error: result.message, values };

  // Notification Telegram après la réponse au client : un souci Telegram ne bloque jamais la commande.
  const createdOrderNumber = result.orderNumber;
  after(() => notifyNewOrder(createdOrderNumber));

  // Permet à ce navigateur (et à lui seul) de revoir la confirmation, même sans compte.
  (await cookies()).set("ms_last_order", result.orderNumber, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60,
    path: "/commande",
  });
  redirect(channel === "whatsapp" ? "/commande/confirmation?canal=whatsapp" : "/commande/confirmation");
}

/** Aperçu d'un code promo sur le panier. La vraie vérification est refaite au moment de la commande. */
export async function checkCouponAction(
  items: CartItem[],
  code: string,
): Promise<{ ok: true; code: string; discount: number } | { ok: false; message: string }> {
  const cart = cartSchema.safeParse(items);
  const clean = normalizeCouponCode(code);
  if (!cart.success || clean === "" || clean.length > 40) return { ok: false, message: "Code promo invalide." };

  // Limite anti-devinette : 20 essais par 10 minutes et par visiteur.
  const ip = await clientIp();
  if ((await countRecent("coupon_check", ip, 10 * 60 * 1000)) >= 20) {
    return { ok: false, message: "Trop d'essais. Réessayez dans quelques minutes." };
  }
  await logEvent({ action: "coupon_check", entity: "ip", entityId: ip });

  const { lines } = await priceCart(cart.data);
  const subtotal = cart.data.reduce((sum, item) => {
    const line = lines.find((l) => l.productId === item.productId);
    return line ? sum + line.unitPrice * Math.min(item.quantity, line.stock) : sum;
  }, 0);

  const result = evaluateCoupon(await findCoupon(clean), subtotal);
  return result.ok ? { ok: true, code: clean, discount: result.discount } : result;
}