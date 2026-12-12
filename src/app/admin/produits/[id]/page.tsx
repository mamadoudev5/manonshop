import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteImageAction, deleteProductAction, makeMainImageAction } from "@/app/admin/produits/actions";
import { ProductForm } from "@/components/admin/product-form";
import { hasRole, requireRole } from "@/lib/admin";
import { getAdminProduct, listCategoryOptions } from "@/services/product.service";

export const metadata: Metadata = { title: "Modifier le produit" };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ cree?: string; images?: string }>;
}) {
  const user = await requireRole("STAFF");
  const { id } = await params;
  const { cree, images: imagesStatus } = await searchParams;

  const [product, categories] = await Promise.all([getAdminProduct(id), listCategoryOptions()]);
  if (!product) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/admin/produits" className="text-sm font-semibold text-brand hover:underline">← Retour aux produits</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy">{product.name}</h1>
        {product.isActive && (
          <Link href={`/produit/${product.slug}`} className="text-sm font-semibold text-brand hover:underline">
            Voir sur la boutique
          </Link>
        )}
      </div>

      {cree && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Produit créé.</p>}
      {imagesStatus === "echec" && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Le produit est créé, mais les photos n&apos;ont pas pu être envoyées. Vérifiez le stockage d&apos;images puis réessayez ci-dessous.
        </p>
      )}

      <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
        <h2 className="mb-4 text-lg font-bold text-navy">Photos</h2>
        {product.images.length === 0 ? (
          <p className="text-sm text-muted">Aucune photo. Ajoutez-en avec le formulaire ci-dessous.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {product.images.map((image, index) => (
              <li key={image.id} className="space-y-2">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-soft">
                  <Image src={image.url} alt={image.alt ?? product.name} fill sizes="200px" className="object-cover" />
                  {index === 0 && (
                    <span className="absolute left-2 top-2 rounded-full bg-brand px-2 py-0.5 text-xs font-bold text-white">Principale</span>
                  )}
                </div>
                <div className="flex gap-3 text-xs font-semibold">
                  {index !== 0 && (
                    <form action={makeMainImageAction}>
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="imageId" value={image.id} />
                      <button className="text-brand hover:underline">Mettre en principale</button>
                    </form>
                  )}
                  <form action={deleteImageAction}>
                    <input type="hidden" name="productId" value={product.id} />
                    <input type="hidden" name="imageId" value={image.id} />
                    <button className="text-red-600 hover:underline">Supprimer</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-3xl border border-line bg-white p-6 sm:p-8">
        <ProductForm
          productId={product.id}
          categories={categories}
          initial={{
            name: product.name,
            slug: product.slug,
            description: product.description ?? "",
            price: String(product.price),
            compareAtPrice: product.compareAtPrice === null ? "" : String(product.compareAtPrice),
            sku: product.sku ?? "",
            stock: String(product.stock),
            lowStockThreshold: String(product.lowStockThreshold),
            categoryId: product.categoryId,
            isActive: product.isActive ? "on" : "",
            isFeatured: product.isFeatured ? "on" : "",
          }}
        />
      </section>

      {hasRole(user.role, "ADMIN") && (
        <section className="rounded-3xl border border-red-200 bg-white p-6 sm:p-8">
          <h2 className="text-lg font-bold text-red-700">Supprimer ce produit</h2>
          <p className="mt-1 text-sm text-muted">
            Un produit déjà commandé n&apos;est pas effacé : il est seulement masqué, pour garder l&apos;historique des commandes.
          </p>
          <form action={deleteProductAction} className="mt-4">
            <input type="hidden" name="id" value={product.id} />
            <button className="rounded-full border border-red-300 px-5 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50">
              Supprimer
            </button>
          </form>
        </section>
      )}
    </div>
  );
}