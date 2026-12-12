import Image from "next/image";
import Link from "next/link";
import { formatFCFA } from "@/lib/utils";
import type { ProductSummary } from "@/types/product";

export function ProductCard({ product }: { product: ProductSummary }) {
  const onSale = product.oldPrice !== undefined;
  const soldOut = product.stock === 0;

  return (
    <article className="group">
      <Link href={`/produit/${product.slug}`} className="flex flex-col gap-3">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-soft text-4xl font-extrabold text-brand/30">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            product.name.charAt(0)
          )}
          {soldOut ? (
            <span className="absolute left-3 top-3 rounded-full bg-navy px-2.5 py-1 text-xs font-bold text-white">Rupture</span>
          ) : onSale ? (
            <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white">Promo</span>
          ) : product.isNew ? (
            <span className="absolute left-3 top-3 rounded-full bg-brand px-2.5 py-1 text-xs font-bold text-white">Nouveau</span>
          ) : null}
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold group-hover:text-brand">{product.name}</h3>
          <p className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-brand">{formatFCFA(product.price)}</span>
            {onSale ? <span className="text-xs text-muted line-through">{formatFCFA(product.oldPrice ?? 0)}</span> : null}
          </p>
        </div>
      </Link>
    </article>
  );
}