import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/products/product-card";
import { Container } from "@/components/ui/container";
import { listCategories } from "@/services/category.service";
import { cn } from "@/lib/utils";
import { listProducts, type SortKey } from "@/services/product.service";

export const metadata: Metadata = { title: "Boutique" };

type Props = {
  searchParams: Promise<{ q?: string; categorie?: string; promo?: string; tri?: string; page?: string }>;
};

const sorts: { key: SortKey; label: string }[] = [
  { key: "nouveautes", label: "Nouveautés" },
  { key: "prix-asc", label: "Prix croissant" },
  { key: "prix-desc", label: "Prix décroissant" },
];

export default async function BoutiquePage({ searchParams }: Props) {
  const { q, categorie, promo, tri, page } = await searchParams;
  const categories = await listCategories();
  const sort = sorts.find((s) => s.key === tri)?.key ?? "nouveautes";

  const { products, total, page: current, pages } = await listProducts({
    q,
    category: categorie,
    promo: Boolean(promo),
    sort,
    page: Number(page) || 1,
  });

  const url = (overrides: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const base = { q, categorie, promo, tri: sort === "nouveautes" ? undefined : sort, ...overrides };
    for (const [key, value] of Object.entries(base)) if (value) params.set(key, value);
    const qs = params.toString();
    return qs ? `/boutique?${qs}` : "/boutique";
  };

  const chip = (active: boolean) =>
    cn(
      "rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
      active ? "border-brand bg-brand text-white" : "border-line hover:border-brand hover:text-brand",
    );

  return (
    <Container className="py-10">
      <h1 className="text-3xl font-extrabold tracking-tight">{q ? `Résultats pour « ${q} »` : "Boutique"}</h1>
      <p className="mt-1 text-sm text-muted">{total} produit{total > 1 ? "s" : ""}</p>

      <nav aria-label="Filtrer par catégorie" className="mt-5 flex flex-wrap gap-2">
        <Link href={url({ categorie: undefined, promo: undefined, page: undefined })} className={chip(!categorie && !promo)}>
          Tout
        </Link>
        {categories.map((c) => (
          <Link key={c.slug} href={url({ categorie: c.slug, promo: undefined, page: undefined })} className={chip(categorie === c.slug)}>
            {c.name}
          </Link>
        ))}
        <Link href={url({ promo: "1", categorie: undefined, page: undefined })} className={chip(Boolean(promo))}>
          Promos
        </Link>
      </nav>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-muted">Trier :</span>
        {sorts.map((s) => (
          <Link key={s.key} href={url({ tri: s.key === "nouveautes" ? undefined : s.key, page: undefined })} className={cn("font-semibold", sort === s.key ? "text-brand" : "text-navy hover:text-brand")}>
            {s.label}
          </Link>
        ))}
      </div>

      {products.length === 0 ? (
        <p className="mt-12 text-muted">
          {total === 0 && !q && !categorie && !promo
            ? "Le catalogue se remplit : revenez très bientôt."
            : "Aucun produit ne correspond à votre recherche."}
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-4 text-sm font-semibold">
          {current > 1 && <Link href={url({ page: String(current - 1) })} className="text-brand hover:underline">← Précédent</Link>}
          <span className="text-muted">Page {current} sur {pages}</span>
          {current < pages && <Link href={url({ page: String(current + 1) })} className="text-brand hover:underline">Suivant →</Link>}
        </div>
      )}
    </Container>
  );
}