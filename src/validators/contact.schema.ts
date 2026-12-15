import { z } from "zod";

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court.").max(80, "Nom trop long."),
  phone: z.string().trim().regex(/^\+?[0-9 ]{8,16}$/, "Numéro de téléphone invalide."),
  email: z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(254).nullable(),
  message: z.string().trim().min(10, "Message trop court (10 caractères minimum).").max(1000, "1000 caractères maximum."),
});

export type ContactInput = z.infer<typeof contactSchema>;
