import { z } from "zod";

export const cartSchema = z
  .array(
    z.object({
      productId: z.string().min(1).max(40),
      quantity: z.number().int().min(1).max(10),
    }),
  )
  .min(1, "Votre panier est vide.")
  .max(20, "Panier trop grand.");

export const checkoutSchema = z.object({
  idempotencyKey: z.string().uuid(),
  customerName: z.string().trim().min(2, "Nom trop court.").max(80, "Nom trop long."),
  customerPhone: z.string().trim().regex(/^\+?[0-9 ]{8,16}$/, "Numéro de téléphone invalide."),
  customerEmail: z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(254).nullable(),
  deliveryZoneId: z.string().min(1, "Choisissez une zone de livraison."),
  neighborhood: z.string().trim().max(80, "80 caractères maximum.").nullable(),
  details: z.string().trim().min(5, "Précisez l'adresse (rue, repère).").max(200, "200 caractères maximum."),
  notes: z.string().trim().max(500, "500 caractères maximum.").nullable(),
  couponCode: z.string().trim().toUpperCase().max(40, "Code trop long.").nullable(),
  cart: z
    .string()
    .max(4000, "Panier invalide.")
    .transform((value, ctx) => {
      try {
        return JSON.parse(value) as unknown;
      } catch {
        ctx.addIssue({ code: "custom", message: "Panier invalide." });
        return z.NEVER;
      }
    })
    .pipe(cartSchema),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;