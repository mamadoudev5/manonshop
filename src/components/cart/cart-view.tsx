"use client";

import Image from "next/image";
import Link from "next/link";
import { useCartPricing } from "@/hooks/use-cart-pricing";
import { MAX_QTY_PER_LINE } from "@/lib/cart-store";
import { setQuantity } from "@/lib/cart-store";
import { formatFCFA } from "@/lib/utils";

const qtyButton =
  "flex h-8 w-8 items-center justify-center rounded-full border border-line text-base font-bold text-navy hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-40";

export function CartView() {
  const { items, lines, subtotal, loading, failed, hasUnavailable } = useCartPricing();

  if (items.length === 0) {
    return (
      <div className="rounded-3xl border border-line bg-soft p-10 text-center">
        <p className="text-lg font-bold text-navy">Votre panier est vide.</p>
        <Link href="/boutique" className="mt-4 inline-block rounded-lg bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark">
          Découvrir la boutique
        </Link>
      </div>
    );
  }
  if (failed) return <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Impossible de charger votre panier. Vérifiez votre connexion puis rechargez la page.</p>;
  if (loading) return <p className="text-sm text-muted">Chargement du panier…</p>;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <ul className="divide-y divide-line rounded-3xl border border-line bg-white">
        {lines.map((line) => {
          const max = Math.min(line.stock, MAX_QTY_PER_LINE);
          return (
            <li key={line.productId} className="flex gap-4 p-4 sm:p-5">
              <Link href={`/produit/${line.slug}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-soft sm:h-24 sm:w-24">
                {line.imageUrl && <Image src={line.imageUrl} alt={line.name} fill sizes="96px" className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex justify-between gap-3">
                  <Link href={`/produit/${line.slug}`} className="text-sm font-semibold text-navy hover:text-brand">
                    {line.name}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setQuantity(line.productId, 0)}
                    className="shrink-0 text-xs font-semibold text-red-600 hover:underline"
                  >
                    Retirer
                  </button>
                </div>
                <p className="text-sm text-muted">{formatFCFA(line.unitPrice)}</p>
                {line.stock === 0 ? (
                  <p className="text-sm font-semibold text-red-600">Rupture de stock : retirez ce produit pour commander.</p>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button type="button" aria-label="Diminuer la quantité" className={qtyButton} onClick={() => setQuantity(line.productId, line.quantity - 1)}>
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{line.quantity}</span>
                      <button type="button" aria-label="Augmenter la quantité" disabled={line.quantity >= max} className={qtyButton} onClick={() => setQuantity(line.productId, line.quantity + 1)}>
                        +
                      </button>
                    </div>
                    <p className="text-sm font-extrabold text-brand">{formatFCFA(line.unitPrice * line.quantity)}</p>
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit rounded-3xl border border-line bg-soft p-6">
        <h2 className="text-lg font-bold text-navy">Récapitulatif</h2>
        <p className="mt-4 flex justify-between text-sm">
          <span className="text-muted">Sous-total</span>
          <span className="font-bold">{formatFCFA(subtotal)}</span>
        </p>
        <p className="mt-2 text-xs text-muted">Les frais de livraison sont calculés à l&apos;étape suivante. Paiement à la livraison.</p>
        {hasUnavailable || lines.length === 0 ? (
          <p className="mt-5 rounded-xl bg-white px-4 py-3 text-sm text-red-600">Retirez les produits indisponibles pour continuer.</p>
        ) : (
          <Link href="/commande" className="mt-5 block rounded-xl bg-brand px-5 py-3.5 text-center text-sm font-bold text-white hover:bg-brand-dark">
            Commander
          </Link>
        )}
      </aside>
    </div>
  );
}