"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/hooks/use-cart";
import { MAX_QTY_PER_LINE } from "@/lib/cart-store";

export function AddToCartButton({ productId, stock }: { productId: string; stock: number }) {
  const { items, add } = useCart();
  const [added, setAdded] = useState(false);

  const inCart = items.find((i) => i.productId === productId)?.quantity ?? 0;
  const limit = Math.min(stock, MAX_QTY_PER_LINE);

  if (stock === 0) {
    return (
      <button disabled className="mt-6 w-full cursor-not-allowed rounded-xl bg-navy/30 px-6 py-4 text-sm font-bold text-white sm:w-auto">
        Rupture de stock
      </button>
    );
  }

  return (
    <div className="mt-6 space-y-3">
      <button
        type="button"
        disabled={inCart >= limit}
        onClick={() => {
          add(productId, 1, limit);
          setAdded(true);
        }}
        className="w-full rounded-xl bg-brand px-6 py-4 text-sm font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {inCart >= limit ? "Quantité maximale dans le panier" : "Ajouter au panier"}
      </button>
      {(added || inCart > 0) && (
        <p className="text-sm">
          <span className="font-semibold text-emerald-600">{inCart} dans votre panier.</span>{" "}
          <Link href="/panier" className="font-bold text-brand hover:underline">
            Voir le panier
          </Link>
        </p>
      )}
    </div>
  );
}