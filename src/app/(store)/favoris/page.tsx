import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProductCard } from "@/components/products/product-card";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { auth } from "@/lib/auth";
import { listFavoriteProductIds } from "@/services/favorite.service";
import { productsByIds } from "@/services/product.service";

export const metadata: Metadata = { title: "Mes favoris", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function FavoritesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/connexion?callbackUrl=%2Ffavoris");

  const products = await productsByIds(await listFavoriteProductIds(session.user.id));

  return (
    <Container className="py-10">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Mes favoris</h1>
      {products.length === 0 ? (
        <div className="rounded-3xl border border-line bg-soft p-10 text-center">
          <p className="text-lg font-bold text-navy">Vous n&apos;avez pas encore de favoris.</p>
          <p className="mt-1 text-sm text-muted">Cliquez sur le cœur d&apos;un produit pour le retrouver ici.</p>
          <ButtonLink href="/boutique" className="mt-5">Découvrir la boutique</ButtonLink>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </Container>
  );
}