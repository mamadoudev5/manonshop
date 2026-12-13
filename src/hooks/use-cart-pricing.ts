"use client";

import { useEffect, useState } from "react";
import { priceCartAction } from "@/app/(store)/panier/actions";
import { useCart } from "@/hooks/use-cart";
import type { PricedLine } from "@/types/cart";

export type CartLine = PricedLine & { quantity: number };

/** Panier + prix et stock actuels lus sur le serveur. Corrige tout seul les quantités trop grandes. */
export function useCartPricing() {
  const { items, setQuantity, removeMany } = useCart();
  const [priced, setPriced] = useState<PricedLine[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      setPriced([]);
      return;
    }
    let cancelled = false;
    priceCartAction(items)
      .then(({ lines, missingIds }) => {
        if (cancelled) return;
        setFailed(false);
        setPriced(lines);
        if (missingIds.length > 0) removeMany(missingIds);
        for (const line of lines) {
          const inCart = items.find((i) => i.productId === line.productId)?.quantity ?? 0;
          if (line.stock > 0 && inCart > line.stock) setQuantity(line.productId, line.stock);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [items, setQuantity, removeMany]);

  const lines: CartLine[] = priced
    ? items.flatMap((item) => {
        const line = priced.find((l) => l.productId === item.productId);
        return line ? [{ ...line, quantity: Math.min(item.quantity, line.stock) }] : [];
      })
    : [];

  return {
    items,
    lines,
    subtotal: lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
    loading: priced === null && items.length > 0 && !failed,
    failed,
    hasUnavailable: lines.some((l) => l.stock === 0),
  };
}