"use client";

import { useSyncExternalStore } from "react";
import { addItem, clearCart, EMPTY_ITEMS, getSnapshot, removeItems, setQuantity, subscribe } from "@/lib/cart-store";

export function useCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_ITEMS);
  const count = items.reduce((total, item) => total + item.quantity, 0);
  return { items, count, add: addItem, setQuantity, removeMany: removeItems, clear: clearCart };
}