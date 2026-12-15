import type { Metadata } from "next";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { inputClass } from "@/components/ui/form";
import { requireRole } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { createCategoryAction, deleteCategoryAction, toggleCategoryAction, updateCategoryAction } from "./actions";

export const metadata: Metadata = { title: "Catégories" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  await requireRole("ADMIN");
  const { ok, erreur } = await searchParams;
  const categories = await prisma.category.findMany({ orderBy: [{ position: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } });
  const label = "mb-1 block text-xs font-semibold text-navy";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Catégories</h1>
      <p className="text-sm text-muted">
        Attention : le menu et les boutons de filtre de la boutique utilisent encore une liste fixe. Une nouvelle catégorie est
        utilisable dans les produits, mais n&apos;apparaît pas encore dans le menu.
      </p>
      {ok && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Enregistré.</p>}
      {erreur && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>}

      <form action={createCategoryAction} className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className={label}>Nom</label><input name="name" required className={inputClass} /></div>
        <div><label className={label}>Adresse (vide = automatique)</label><input name="slug" className={inputClass} /></div>
        <div><label className={label}>Position</label><input name="position" defaultValue="0" inputMode="numeric" className={inputClass} /></div>
        <div className="flex items-end"><button className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark">Ajouter</button></div>
      </form>

      <div className="space-y-3">
        {categories.map((c) => (
          <div key={c.id} className="rounded-2xl border border-line bg-white p-4">
            <form action={updateCategoryAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <input type="hidden" name="id" value={c.id} />
              <input name="name" defaultValue={c.name} aria-label="Nom" className={inputClass} />
              <input name="slug" defaultValue={c.slug} aria-label="Adresse" className={inputClass} />
              <input name="position" defaultValue={String(c.position)} inputMode="numeric" aria-label="Position" className={inputClass} />
              <button className="rounded-xl border border-line px-4 py-3 text-sm font-bold text-navy hover:border-brand">Enregistrer</button>
            </form>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
              <span className={c.isActive ? "font-semibold text-emerald-600" : "font-semibold text-muted"}>{c.isActive ? "Active" : "Désactivée"}</span>
              <span className="text-muted">{c._count.products} produit(s)</span>
              <form action={toggleCategoryAction}>
                <input type="hidden" name="id" value={c.id} />
                <button className="font-semibold text-brand hover:underline">{c.isActive ? "Désactiver" : "Activer"}</button>
              </form>
              <form action={deleteCategoryAction}>
                <input type="hidden" name="id" value={c.id} />
                <ConfirmButton message={`Supprimer la catégorie ${c.name} ?`} className="font-semibold text-red-600 hover:underline">Supprimer</ConfirmButton>
              </form>
            </div>
          </div>
        ))}
        {categories.length === 0 && <p className="text-sm text-muted">Aucune catégorie.</p>}
      </div>
    </div>
  );
}