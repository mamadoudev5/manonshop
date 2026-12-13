import type { CartItem } from "@/types/cart";

/**
 * Panier du navigateur (localStorage). Fonctionne sans compte.
 * Les prix ne sont jamais stockés ici : le serveur les relit en base.
 */
const KEY = "manonshop-cart-v1";
export const MAX_QTY_PER_LINE = 10;
export const MAX_LINES = 20;
export const EMPTY_ITEMS: CartItem[] = [];

let raw: string | null | undefined;
let snapshot: CartItem[] = EMPTY_ITEMS;
const listeners = new Set<() => void>();

function parse(text: string | null): CartItem[] {
  if (!text) return EMPTY_ITEMS;
  try {
    const data: unknown = JSON.parse(text);
    if (!Array.isArray(data)) return EMPTY_ITEMS;
    const items: CartItem[] = [];
    for (const entry of data) {
      if (
        typeof entry === "object" && entry !== null &&
        typeof (entry as CartItem).productId === "string" &&
        Number.isInteger((entry as CartItem).quantity)
      ) {
        const { productId, quantity } = entry as CartItem;
        if (quantity >= 1) items.push({ productId, quantity: Math.min(quantity, MAX_QTY_PER_LINE) });
      }
    }
    return items.slice(0, MAX_LINES);
  } catch {
    return EMPTY_ITEMS;
  }
}

function load() {
  let current: string | null;
  try {
    current = window.localStorage.getItem(KEY);
  } catch {
    return; // stockage bloqué : on garde le panier en mémoire
  }
  if (current !== raw) {
    raw = current;
    snapshot = parse(current);
  }
}

export function getSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  load();
  return snapshot;
}

export function subscribe(callback: () => void): () => void {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function commit(items: CartItem[]) {
  const text = JSON.stringify(items);
  raw = text;
  snapshot = items;
  try {
    window.localStorage.setItem(KEY, text);
  } catch {
    /* panier gardé en mémoire seulement */
  }
  listeners.forEach((listener) => listener());
}

export function addItem(productId: string, quantity: number, max: number) {
  const items = getSnapshot();
  const limit = Math.min(max, MAX_QTY_PER_LINE);
  const existing = items.find((i) => i.productId === productId);
  if (existing) {
    commit(items.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(i.quantity + quantity, limit) } : i)));
  } else if (items.length < MAX_LINES) {
    commit([...items, { productId, quantity: Math.min(quantity, limit) }]);
  }
}

export function setQuantity(productId: string, quantity: number) {
  const items = getSnapshot();
  if (quantity < 1) return commit(items.filter((i) => i.productId !== productId));
  commit(items.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(quantity, MAX_QTY_PER_LINE) } : i)));
}

export function removeItems(productIds: string[]) {
  commit(getSnapshot().filter((i) => !productIds.includes(i.productId)));
}

export function clearCart() {
  commit(EMPTY_ITEMS);
}