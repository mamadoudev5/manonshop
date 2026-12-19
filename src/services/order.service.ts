import crypto from "node:crypto";
import { Prisma } from "@prisma/client";
import { countRecent, logEvent } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { evaluateCoupon } from "@/services/coupon.service";
import type { CheckoutInput } from "@/validators/order.schema";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_ORDERS_PER_PHONE_PER_HOUR = 5;

class OrderError extends Error {}

function generateOrderNumber(): string {
  const now = new Date();
  const date = `${String(now.getUTCFullYear()).slice(2)}${String(now.getUTCMonth() + 1).padStart(2, "0")}${String(now.getUTCDate()).padStart(2, "0")}`;
  const code = Array.from(crypto.randomBytes(5), (b) => ALPHABET.charAt(b % ALPHABET.length)).join("");
  return `MS-${date}-${code}`;
}

export function listDeliveryZones() {
  return prisma.deliveryZone.findMany({ where: { isActive: true }, orderBy: { fee: "asc" } });
}

/** Préremplit le formulaire de commande d'un client connecté. */
export async function getCheckoutDefaults(userId: string) {
  const [user, address] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true, phone: true } }),
    prisma.address.findFirst({ where: { userId, isDefault: true } }),
  ]);
  return {
    name: address?.fullName ?? user?.name ?? "",
    phone: address?.phone ?? user?.phone ?? "",
    email: user?.email ?? "",
    neighborhood: address?.neighborhood ?? "",
    details: address?.details ?? "",
  };
}

export type PlaceOrderResult = { ok: true; orderNumber: string } | { ok: false; message: string };

export async function placeOrder(
  input: CheckoutInput,
  userId: string | null,
  channel: "web" | "whatsapp" = "web",
): Promise<PlaceOrderResult> {
  // Double clic ou renvoi du formulaire : on renvoie la commande déjà créée.
  const existing = await prisma.order.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    select: { orderNumber: true },
  });
  if (existing) return { ok: true, orderNumber: existing.orderNumber };

  // Limite anti-abus : 5 commandes par heure et par numéro de téléphone.
  const phoneKey = input.customerPhone.replace(/\s/g, "");
  if ((await countRecent("order_created", phoneKey, 60 * 60 * 1000)) >= MAX_ORDERS_PER_PHONE_PER_HOUR) {
    return { ok: false, message: "Trop de commandes avec ce numéro en peu de temps. Réessayez plus tard." };
  }

  const zone = await prisma.deliveryZone.findFirst({ where: { id: input.deliveryZoneId, isActive: true } });
  if (!zone) return { ok: false, message: "Cette zone de livraison n'est plus disponible." };

  // Regroupe les lignes d'un même produit.
  const wanted = new Map<string, number>();
  for (const item of input.cart) wanted.set(item.productId, (wanted.get(item.productId) ?? 0) + item.quantity);
  const ids = [...wanted.keys()].sort();

  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const order = await prisma.$transaction(
        async (tx) => {
          const products = await tx.product.findMany({
            where: { id: { in: ids }, isActive: true },
            select: { id: true, name: true, price: true },
            orderBy: { id: "asc" },
          });
          if (products.length !== ids.length) {
            throw new OrderError("Un produit de votre panier n'est plus disponible. Mettez votre panier à jour.");
          }

          let subtotal = 0;
          const items: { productId: string; name: string; unitPrice: number; quantity: number; lineTotal: number }[] = [];
          for (const product of products) {
            const quantity = wanted.get(product.id) ?? 0;
            // La mise à jour n'a lieu que s'il reste assez de stock : jamais de stock négatif.
            const updated = await tx.product.updateMany({
              where: { id: product.id, isActive: true, stock: { gte: quantity } },
              data: { stock: { decrement: quantity } },
            });
            if (updated.count !== 1) throw new OrderError(`Stock insuffisant pour « ${product.name} ».`);
            const lineTotal = product.price * quantity;
            subtotal += lineTotal;
            items.push({ productId: product.id, name: product.name, unitPrice: product.price, quantity, lineTotal });
          }

          // Code promo : revérifié ici, dans la transaction, avec le vrai sous-total.
          let discount = 0;
          let couponId: string | null = null;
          let couponCode: string | null = null;
          if (input.couponCode) {
            const coupon = await tx.coupon.findUnique({ where: { code: input.couponCode } });
            const check = evaluateCoupon(coupon, subtotal);
            if (!coupon || !check.ok) throw new OrderError(check.ok ? "Code promo invalide." : check.message);
            // Réservation du code : ne réussit que si personne ne l'a utilisé entre-temps.
            const claimed = await tx.coupon.updateMany({
              where: { id: coupon.id, usedCount: coupon.usedCount },
              data: { usedCount: { increment: 1 } },
            });
            if (claimed.count !== 1) throw new OrderError("Ce code promo vient d'être utilisé. Réessayez.");
            discount = check.discount;
            couponId = coupon.id;
            couponCode = coupon.code;
          }

          const afterDiscount = subtotal - discount;
          const deliveryFee = zone.freeAbove !== null && afterDiscount >= zone.freeAbove ? 0 : zone.fee;
          const total = afterDiscount + deliveryFee;

          return tx.order.create({
            data: {
              orderNumber: generateOrderNumber(),
              idempotencyKey: input.idempotencyKey,
              userId,
              paymentMethod: "CASH_ON_DELIVERY",
              subtotal,
              discountTotal: discount,
              deliveryFee,
              total,
              couponId,
              couponCode,
              deliveryZoneId: zone.id,
              customerName: input.customerName,
              customerPhone: input.customerPhone,
              customerEmail: input.customerEmail,
              shippingCity: zone.name,
              shippingNeighborhood: input.neighborhood,
              shippingDetails: input.details,
              notes: channel === "whatsapp" ? `📲 Commande passée via WhatsApp.${input.notes ? ` ${input.notes}` : ""}` : input.notes,
              items: { create: items },
              history: {
                create: {
                  fromStatus: null,
                  toStatus: "PENDING",
                  note: channel === "whatsapp" ? "Commande passée (via WhatsApp)" : "Commande passée",
                  actor: userId ? `user:${userId}` : "system",
                },
              },
              payments: { create: { provider: "cod", method: "CASH_ON_DELIVERY", amount: total } },
            },
            select: { id: true, orderNumber: true },
          });
        },
        { timeout: 15_000 },
      );

      await logEvent({
        userId,
        action: "order_created",
        entity: "phone",
        entityId: phoneKey,
        metadata: { orderNumber: order.orderNumber },
      });
      return { ok: true, orderNumber: order.orderNumber };
    } catch (error) {
      if (error instanceof OrderError) return { ok: false, message: error.message };
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const target = String(error.meta?.target);
        if (target.includes("idempotencyKey")) {
          const again = await prisma.order.findUnique({
            where: { idempotencyKey: input.idempotencyKey },
            select: { orderNumber: true },
          });
          if (again) return { ok: true, orderNumber: again.orderNumber };
        }
        if (target.includes("orderNumber")) continue; // numéro déjà pris : on en tire un autre
      }
      console.error("Échec de création de commande", error);
      return { ok: false, message: "Un problème est survenu. Votre commande n'a pas été enregistrée, réessayez." };
    }
  }
  return { ok: false, message: "Un problème est survenu. Votre commande n'a pas été enregistrée, réessayez." };
}

export function getOrderByNumber(orderNumber: string) {
  return prisma.order.findUnique({
    where: { orderNumber },
    include: {
      items: true,
      history: { orderBy: { createdAt: "asc" } },
    },
  });
}