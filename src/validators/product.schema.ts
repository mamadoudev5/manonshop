import { z } from "zod";

/** Nombre entier saisi en texte ("12 500" accepté). */
const wholeNumber = (label: string, min: number, max: number) =>
  z
    .string()
    .transform((s) => s.replace(/[\s\u00a0\u202f]/g, ""))
    .pipe(
      z
        .string()
        .regex(/^\d+$/, `${label} : entrez un nombre entier.`)
        .transform(Number)
        .pipe(z.number().min(min, `${label} : minimum ${min}.`).max(max, `${label} trop élevé.`)),
    );

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Nom trop court.").max(120, "120 caractères maximum."),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Adresse trop courte.")
      .max(140)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lettres minuscules, chiffres et tirets seulement."),
    description: z.string().trim().max(5000, "5000 caractères maximum."),
    price: wholeNumber("Prix", 1, 100_000_000),
    // null quand le champ est vide.
    compareAtPrice: wholeNumber("Ancien prix", 1, 100_000_000).nullable(),
    sku: z.string().trim().max(40, "40 caractères maximum.").nullable(),
    stock: wholeNumber("Stock", 0, 1_000_000),
    lowStockThreshold: wholeNumber("Seuil d'alerte", 0, 1_000_000),
    categoryId: z.string().min(1, "Choisissez une catégorie."),
    isActive: z.boolean(),
    isFeatured: z.boolean(),
  })
  .refine((d) => d.compareAtPrice === null || d.compareAtPrice > d.price, {
    path: ["compareAtPrice"],
    message: "L'ancien prix doit être supérieur au prix actuel.",
  });

export type ProductInput = z.infer<typeof productSchema>;