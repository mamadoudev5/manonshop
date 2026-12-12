import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/products/product-card";
import { Container } from "@/components/ui/container";
import { categories, demoProducts } from "@/lib/demo-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Boutique" };

type Props = {
  searchParams: Promise<{ q?: string; categorie?: string; promo?: string }>;
};

export default async function BoutiquePage({ searchParams }: Props) {
  const { q, categorie, promo } = await searchParams;
  const term = q?.trim().toLowerCase() ?? "";

  // Filtrage sur les données de démonstration. Sera fait par la base de données (module 6).
  const products = demoProducts.filter(
    (p) =>
      (!categorie || p.category === categorie) &&
      (!term || p.name.toLowerCase().includes(term)) &&
      (!promo || p.oldPrice !== undefined),
  );

  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
      active ? "border-brand bg-brand text-white" : "border-line hover:border-brand hover:text-brand",
    );

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">Boutique</h1>

      <nav aria-label="Filtrer par catégorie" className="mt-5 flex flex-wrap gap-2">
        <Link href="/boutique" className={chip(!categorie && !promo)}>
          Tout
        </Link>
        {categories.map((c) => (
          <Link key={c.slug} href={`/boutique?categorie=${c.slug}`} className={chip(categorie === c.slug)}>
            {c.name}
          </Link>
        ))}
        <Link href="/boutique?promo=1" className={chip(Boolean(promo))}>
          Promos
        </Link>
      </nav>

      {products.length === 0 ? (
        <p className="mt-12 text-muted">Aucun produit ne correspond à votre recherche.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
      <p className="mt-8 text-xs text-muted">Aperçu : produits d&apos;exemple, le vrai catalogue arrive bientôt.</p>
    </Container>
  );
}