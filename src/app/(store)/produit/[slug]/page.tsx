import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { ProductCard } from "@/components/products/product-card";
import { FavoriteButton } from "@/components/products/favorite-button";
import { ReviewsSection } from "@/components/products/reviews-section";
import { Stars } from "@/components/products/stars";
import { Container } from "@/components/ui/container";
import { auth } from "@/lib/auth";
import { formatFCFA } from "@/lib/utils";
import { isFavorite } from "@/services/favorite.service";
import { getProductBySlug, relatedProducts } from "@/services/product.service";
import { productReviews, reviewEligibility } from "@/services/review.service";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produit introuvable" };
  return {
    title: product.name,
    description: product.description?.slice(0, 160) ?? `${product.name} à ${formatFCFA(product.price)} sur ManonShop.`,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const session = await auth();
  const userId = session?.user?.id ?? null;
  const [related, favorite, reviewData, eligibility] = await Promise.all([
    relatedProducts(product.category.id, product.id),
    userId ? isFavorite(userId, product.id) : Promise.resolve(false),
    productReviews(product.id),
    reviewEligibility(userId, product.id),
  ]);
  const [main, ...others] = product.images;
  const onSale = product.compareAtPrice !== null && product.compareAtPrice > product.price;
  const discount = onSale && product.compareAtPrice ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;

  const stockLabel =
    product.stock === 0
      ? { text: "Rupture de stock", className: "text-red-600" }
      : product.stock <= product.lowStockThreshold
        ? { text: `Plus que ${product.stock} en stock`, className: "text-accent" }
        : { text: "En stock", className: "text-emerald-600" };

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    ...(main ? { image: main.url } : {}),
    ...(product.description ? { description: product.description.slice(0, 300) } : {}),
    offers: {
      "@type": "Offer",
      priceCurrency: "XOF",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(reviewData.count > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: Number(reviewData.average.toFixed(1)), reviewCount: reviewData.count } }
      : {}),
  };

  return (
    <Container className="py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="mb-6 text-sm text-muted" aria-label="Fil d'Ariane">
        <Link href="/boutique" className="hover:text-brand">Boutique</Link> /{" "}
        <Link href={`/boutique?categorie=${product.category.slug}`} className="hover:text-brand">{product.category.name}</Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl bg-soft text-7xl font-extrabold text-brand/30">
            {main ? (
              <Image src={main.url} alt={main.alt ?? product.name} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            ) : (
              product.name.charAt(0)
            )}
          </div>
          {others.length > 0 && (
            <ul className="grid grid-cols-5 gap-3">
              {others.map((image) => (
                <li key={image.id} className="relative aspect-square overflow-hidden rounded-xl bg-soft">
                  <Image src={image.url} alt={image.alt ?? product.name} fill sizes="120px" className="object-cover" />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-navy">{product.name}</h1>
            <FavoriteButton productId={product.id} slug={product.slug} isFavorite={favorite} />
          </div>
          <p className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold text-brand">{formatFCFA(product.price)}</span>
            {onSale && product.compareAtPrice && (
              <>
                <span className="text-base text-muted line-through">{formatFCFA(product.compareAtPrice)}</span>
                <span className="rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-white">-{discount}%</span>
              </>
            )}
          </p>
          {reviewData.count > 0 && (
            <a href="#avis" className="mt-3 flex items-center gap-2 text-sm">
              <Stars value={reviewData.average} className="text-lg" />
              <span className="font-semibold text-navy">{reviewData.average.toFixed(1).replace(".", ",")}</span>
              <span className="text-muted">({reviewData.count} avis)</span>
            </a>
          )}
          <p className={`mt-3 text-sm font-semibold ${stockLabel.className}`}>{stockLabel.text}</p>

          <AddToCartButton productId={product.id} stock={product.stock} />
          <p className="mt-3 text-xs text-muted">Paiement en espèces à la livraison.</p>

          {product.description && (
            <div className="mt-8">
              <h2 className="text-lg font-bold text-navy">Description</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{product.description}</p>
            </div>
          )}
        </div>
      </div>

      <ReviewsSection
        productId={product.id}
        slug={product.slug}
        reviews={reviewData.reviews}
        average={reviewData.average}
        count={reviewData.count}
        eligibility={eligibility}
      />

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-5 text-2xl font-extrabold tracking-tight">Dans la même catégorie</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
