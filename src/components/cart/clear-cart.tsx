"use client";

import { useEffect } from "react";
import { clearCart } from "@/lib/cart-store";

/** Vide le panier une fois la commande enregistrée. */
export function ClearCart() {
  useEffect(() => {
    clearCart();
  }, []);
  return null;
}