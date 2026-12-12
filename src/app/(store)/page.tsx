import Link from "next/link";
import { ProductCard } from "@/components/products/product-card";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { categories } from "@/lib/demo-data";
import { latestProducts } from "@/services/product.service";

const promises = [
  { title: "Paiement à la livraison", text: "Payez en recevant votre colis." },
  { title: "Livraison au Mali", text: "Livraison chez vous." },
  { title: "Suivi de commande", text: "Chaque étape depuis votre compte." },
  { title: "Service client", text: "Une équipe qui vous répond." },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const trending = await latestProducts(6);

  return (
    <>
      <section className="pt-6">
        <Container>
          <div className="grid overflow-hidden rounded-3xl bg-soft lg:grid-cols-2">
            <div className="flex flex-col justify-center gap-5 p-8 sm:p-14">
              <p className="text-sm font-bold text-brand">Découvrez. Achetez. Évoluez.</p>
              <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
                Les derniers <span className="text-brand">gadgets</span> high-tech.
              </h1>
              <p className="max-w-md text-lg leading-relaxed text-muted">
                Des appareils pratiques pour améliorer votre quotidien, livrés chez vous.
              </p>
              <div className="mt-1 flex flex-wrap gap-3">
                <ButtonLink href="/boutique">Acheter maintenant</ButtonLink>
                <ButtonLink href="/boutique?promo=1" variant="outline">
                  Voir les promos
                </ButtonLink>
              </div>
              <p className="flex flex-wrap gap-x-6 gap-y-1 pt-2 text-sm font-semibold text-muted">
                <span>Livraison au Mali</span>
                <span>Paiement à la livraison</span>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 bg-brand p-6 sm:p-10">
              {categories.slice(0, 4).map((c) => (
                <Link
                  key={c.slug}
                  href={`/boutique?categorie=${c.slug}`}
                  className="flex min-h-32 flex-col justify-end rounded-2xl bg-white/10 p-5 text-white transition-colors hover:bg-white/20"
                >
                  <span className="text-lg font-bold">{c.name}</span>
                  <span className="text-sm text-white/75">{c.tagline}</span>
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="pt-6">
        <Container>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/boutique?categorie=${c.slug}`}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-soft p-4 transition-colors hover:bg-line"
                >
                  <span className="flex flex-col">
                    <span className="text-[15px] font-bold">{c.name}</span>
                    <span className="text-xs text-muted">{c.tagline}</span>
                  </span>
                  <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                    ›
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="pt-12">
        <Container>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-extrabold tracking-tight">Produits tendance</h2>
            <Link href="/boutique" className="text-sm font-bold text-brand hover:underline">
              Voir tout
            </Link>
          </div>
          {trending.length === 0 ? (
            <p className="text-muted">Le catalogue se remplit : revenez très bientôt.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {trending.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </Container>
      </section>

      <section className="pt-12">
        <Container>
          <ul className="grid gap-4 rounded-2xl bg-soft p-6 sm:grid-cols-2 lg:grid-cols-4">
            {promises.map((item) => (
              <li key={item.title} className="flex flex-col gap-1">
                <span className="text-sm font-bold">{item.title}</span>
                <span className="text-sm text-muted">{item.text}</span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="pt-12">
        <Container>
          <div className="flex flex-col items-start gap-4 rounded-3xl bg-brand p-8 text-white sm:p-12">
            <h2 className="text-3xl font-extrabold leading-tight">Offres exclusives pour vous</h2>
            <p className="max-w-md text-white/80">Des gadgets sélectionnés à prix réduit.</p>
            <ButtonLink href="/boutique?promo=1" variant="white">
              Voir les offres
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}