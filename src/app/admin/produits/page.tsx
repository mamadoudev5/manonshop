import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { adminListProducts } from "@/services/product.service";
import { formatFCFA } from "@/lib/utils";

export const metadata: Metadata = { title: "Produits" };

const messages: Record<string, string> = {
  supprime: "Produit supprimé.",
  desactive: "Ce produit a déjà été commandé : il a été masqué de la boutique plutôt que supprimé.",
};

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; msg?: string }>;
}) {
  const { q, page, msg } = await searchParams;
  const { products, total, page: current, pages } = await adminListProducts({ q, page: Number(page) || 1 });
  const href = (p: number) => `/admin/produits?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy">Produits ({total})</h1>
        <Link href="/admin/produits/nouveau" className="rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark">
          Nouveau produit
        </Link>
      </div>

      {msg && messages[msg] && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{messages[msg]}</p>}

      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Rechercher par nom ou code…"
          className="w-full max-w-sm rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-brand"
        />
        <button className="rounded-full border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:bg-soft">Chercher</button>
      </form>

      {products.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-8 text-center text-sm text-muted">
          Aucun produit pour le moment. Cliquez sur « Nouveau produit » pour commencer.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs uppercase text-muted">
              <tr>
                <th className="p-3">Produit</th>
                <th className="p-3">Catégorie</th>
                <th className="p-3">Prix</th>
                <th className="p-3">Stock</th>
                <th className="p-3">État</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => {
                const image = p.images[0]?.url;
                return (
                  <tr key={p.id} className="hover:bg-soft/60">
                    <td className="p-3">
                      <Link href={`/admin/produits/${p.id}`} className="flex items-center gap-3 font-semibold text-navy hover:text-brand">
                        <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-soft">
                          {image && <Image src={image} alt="" fill sizes="44px" className="object-cover" />}
                        </span>
                        {p.name}
                      </Link>
                    </td>
                    <td className="p-3 text-muted">{p.category.name}</td>
                    <td className="p-3 font-semibold">{formatFCFA(p.price)}</td>
                    <td className="p-3">
                      <span className={p.stock === 0 ? "font-bold text-red-600" : p.stock <= p.lowStockThreshold ? "font-bold text-accent" : ""}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.isActive ? "bg-emerald-50 text-emerald-700" : "bg-soft text-muted"}`}>
                        {p.isActive ? "Visible" : "Masqué"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm font-semibold">
          {current > 1 && <Link href={href(current - 1)} className="text-brand hover:underline">← Précédent</Link>}
          <span className="text-muted">Page {current} sur {pages}</span>
          {current < pages && <Link href={href(current + 1)} className="text-brand hover:underline">Suivant →</Link>}
        </div>
      )}
    </div>
  );
}