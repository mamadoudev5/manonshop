import { z } from "zod";

export const reviewSchema = z.object({
  productId: z.string().min(1).max(40),
  rating: z
    .string()
    .regex(/^[1-5]$/, "Choisissez une note de 1 à 5 étoiles.")
    .transform(Number),
  comment: z
    .string()
    .trim()
    .max(600, "600 caractères maximum.")
    .transform((s) => (s === "" ? null : s)),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
