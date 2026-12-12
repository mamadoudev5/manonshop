import { formatFCFA } from "@/lib/utils";
import type { ProductSummary } from "@/types/product";

/**
 * Carte produit. Pas encore de lien ni d'image : la fiche produit et les photos
 * arrivent avec le module 6 (catalogue).
 */
export function ProductCard({ product }: { product: ProductSummary }) {
  const onSale = product.oldPrice !== undefined;

  return (
    <article className="flex flex-col gap-3">
      <div className="relative flex aspect-square items-center justify-center rounded-2xl bg-soft text-4xl font-extrabold text-brand/30">
        {product.name.charAt(0)}
        {onSale ? (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white">
            Promo
          </span>
        ) : product.isNew ? (
          <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white">
            Nouveau
          </span>
        ) : null}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold">{product.name}</h3>
        <p className="flex items-baseline gap-2">
          <span className="text-base font-extrabold text-brand">{formatFCFA(product.price)}</span>
          {onSale ? (
            <span className="text-xs text-muted line-through">{formatFCFA(product.oldPrice ?? 0)}</span>
          ) : null}
        </p>
      </div>
    </article>
  );
}