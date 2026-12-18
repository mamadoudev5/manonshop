import type { MetadataRoute } from "next";
import { listCategories } from "@/services/category.service";
import { SITE_URL } from "@/lib/site";
import { prisma } from "@/lib/prisma";

// Régénéré toutes les heures : les nouveaux produits apparaissent sans redéploiement.
export const revalidate = 3600;

const base = SITE_URL;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const categories = await listCategories();
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/boutique`, changeFrequency: "daily", priority: 0.9 },
    ...["a-propos", "faq", "contact", "mentions-legales", "conditions-generales-de-vente", "confidentialite"].map((path) => ({
      url: `${base}/${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...categories.map((c) => ({
      url: `${base}/boutique?categorie=${encodeURIComponent(c.slug)}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ];

  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
      take: 5000,
    });
    return [
      ...pages,
      ...products.map((p) => ({
        url: `${base}/produit/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch (error) {
    // Base injoignable : on renvoie au moins les pages fixes plutôt qu'une erreur.
    console.error("[sitemap]", error instanceof Error ? error.message : error);
    return pages;
  }
}