import type { Metadata } from "next";
import Link from "next/link";
import { ProductForm } from "@/components/admin/product-form";
import { listCategoryOptions } from "@/services/product.service";

export const metadata: Metadata = { title: "Nouveau produit" };

export default async function NewProductPage() {
  const categories = await listCategoryOptions();
  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/admin/produits" className="text-sm font-semibold text-brand hover:underline">← Retour aux produits</Link>
      <h1 className="text-2xl font-extrabold text-navy">Nouveau produit</h1>
      <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
        <ProductForm
          categories={categories}
          initial={{ name: "", slug: "", description: "", price: "", compareAtPrice: "", sku: "", stock: "0", lowStockThreshold: "5", categoryId: "", isActive: "on", isFeatured: "" }}
        />
      </div>
    </div>
  );
}