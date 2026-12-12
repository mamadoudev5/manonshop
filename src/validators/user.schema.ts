import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(254, "Adresse trop longue.");

// 72 caractères : limite de bcrypt.
const password = z
  .string()
  .min(8, "Au moins 8 caractères.")
  .max(72, "72 caractères maximum.")
  .regex(/[A-Za-z]/, "Ajoutez au moins une lettre.")
  .regex(/[0-9]/, "Ajoutez au moins un chiffre.");

const phone = z.string().trim().regex(/^\+?[0-9 ]{8,16}$/, "Numéro de téléphone invalide.");

const sameAs = (a: string, b: string) => a === b;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Nom trop court.").max(80, "Nom trop long."),
    email,
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => sameAs(d.password, d.confirmPassword), {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas.",
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Mot de passe requis.").max(72),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    token: z.string().regex(/^[a-f0-9]{64}$/, "Lien invalide."),
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => sameAs(d.password, d.confirmPassword), {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas.",
  });

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court.").max(80, "Nom trop long."),
  phone: phone.or(z.literal("")),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Mot de passe actuel requis.").max(72),
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => sameAs(d.password, d.confirmPassword), {
    path: ["confirmPassword"],
    message: "Les mots de passe ne correspondent pas.",
  });

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Donnez un nom à cette adresse.").max(30, "30 caractères maximum."),
  fullName: z.string().trim().min(2, "Nom trop court.").max(80),
  phone,
  city: z.string().trim().min(2, "Ville requise.").max(60),
  neighborhood: z.string().trim().max(80).optional(),
  details: z.string().trim().min(5, "Précisez l'adresse (rue, repère).").max(200),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type AddressInput = z.infer<typeof addressSchema>;