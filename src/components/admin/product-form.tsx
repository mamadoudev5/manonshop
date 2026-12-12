"use client";

import { useActionState } from "react";
import { saveProductAction } from "@/app/admin/produits/actions";
import { ImageInput } from "@/components/admin/image-input";
import { FormMessage, inputClass, SubmitButton, TextField } from "@/components/ui/form";

type Props = {
  productId?: string;
  categories: { id: string; name: string }[];
  initial: Record<string, string>;
};

export function ProductForm({ productId, categories, initial }: Props) {
  const [state, action] = useActionState(saveProductAction, undefined);
  const fe = state?.fieldErrors;
  const v = state?.values ?? initial;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={productId ?? ""} />
      <FormMessage error={state?.error} success={state?.success} />

      <TextField name="name" label="Nom du produit" defaultValue={v.name} errors={fe?.name} required />

      <div>
        <label htmlFor="description" className="mb-1.5 block text-sm font-semibold text-navy">
          Description
        </label>
        <textarea id="description" name="description" rows={5} defaultValue={v.description} className={inputClass} />
        {fe?.description?.map((m) => (
          <p key={m} className="mt-1 text-xs text-red-600">{m}</p>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="price" label="Prix (FCFA)" defaultValue={v.price} errors={fe?.price} placeholder="12500" required />
        <TextField name="compareAtPrice" label="Ancien prix (promo, facultatif)" defaultValue={v.compareAtPrice} errors={fe?.compareAtPrice} placeholder="15000" />
        <TextField name="stock" label="Stock" defaultValue={v.stock} errors={fe?.stock} required />
        <TextField name="lowStockThreshold" label="Alerte stock bas à partir de" defaultValue={v.lowStockThreshold} errors={fe?.lowStockThreshold} required />
      </div>

      <div>
        <label htmlFor="categoryId" className="mb-1.5 block text-sm font-semibold text-navy">
          Catégorie
        </label>
        <select id="categoryId" name="categoryId" defaultValue={v.categoryId} className={inputClass} required>
          <option value="" disabled>
            Choisir…
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {fe?.categoryId?.map((m) => (
          <p key={m} className="mt-1 text-xs text-red-600">{m}</p>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="sku" label="Code produit (SKU, facultatif)" defaultValue={v.sku} errors={fe?.sku} />
        <TextField name="slug" label="Adresse de la page (laisser vide = automatique)" defaultValue={v.slug} errors={fe?.slug} />
      </div>

      <div className="flex flex-wrap gap-6 text-sm font-semibold text-navy">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isActive" defaultChecked={v.isActive === "on"} className="h-4 w-4 accent-brand" />
          Visible dans la boutique
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="isFeatured" defaultChecked={v.isFeatured === "on"} className="h-4 w-4 accent-brand" />
          Mis en avant sur l&apos;accueil
        </label>
      </div>

      <ImageInput />

      <SubmitButton className="sm:w-auto">{productId ? "Enregistrer les modifications" : "Créer le produit"}</SubmitButton>
    </form>
  );
}