"use server";

import { priceCart } from "@/services/cart.service";
import type { CartItem, PricedLine } from "@/types/cart";
import { cartSchema } from "@/validators/order.schema";

/** Prix et stock actuels des produits d'un panier. Données publiques : aucun compte requis. */
export async function priceCartAction(items: CartItem[]): Promise<{ lines: PricedLine[]; missingIds: string[] }> {
  const parsed = cartSchema.safeParse(items);
  if (!parsed.success) return { lines: [], missingIds: [] };
  return priceCart(parsed.data);
}