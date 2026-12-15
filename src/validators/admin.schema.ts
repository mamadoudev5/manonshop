import { z } from "zod";

const int = (label: string, min: number, max: number) =>
  z
    .string()
    .transform((s) => s.replace(/[\s  ]/g, ""))
    .pipe(z.string().regex(/^\d+$/, `${label} : nombre entier.`).transform(Number).pipe(z.number().min(min, `${label} : minimum ${min}.`).max(max, `${label} trop élevé.`)));

const optionalInt = (label: string, min: number, max: number) =>
  z.string().transform((s) => s.trim()).pipe(z.union([z.literal("").transform(() => null), int(label, min, max)]));

const optionalDate = (label: string, endOfDay = false) =>
  z
    .string()
    .trim()
    .transform((s, ctx) => {
      if (s === "") return null;
      const d = new Date(`${s}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`);
      if (Number.isNaN(d.getTime())) {
        ctx.addIssue({ code: "custom", message: `${label} : date invalide.` });
        return z.NEVER;
      }
      return d;
    });

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, "Code : 3 à 30 caractères (lettres, chiffres, - et _)."),
    type: z.enum(["PERCENT", "FIXED"]),
    value: int("Valeur", 1, 100_000_000),
    minOrderAmount: optionalInt("Minimum de commande", 1, 100_000_000),
    maxUses: optionalInt("Utilisations max", 1, 1_000_000),
    startsAt: optionalDate("Début"),
    endsAt: optionalDate("Fin", true),
  })
  .superRefine((v, ctx) => {
    if (v.type === "PERCENT" && v.value > 100) ctx.addIssue({ code: "custom", path: ["value"], message: "Un pourcentage ne dépasse pas 100." });
    if (v.startsAt && v.endsAt && v.endsAt < v.startsAt) ctx.addIssue({ code: "custom", path: ["endsAt"], message: "La fin est avant le début." });
  });

export const zoneSchema = z.object({
  name: z.string().trim().min(2, "Nom trop court.").max(60, "60 caractères maximum."),
  fee: int("Frais", 0, 1_000_000),
  freeAbove: optionalInt("Gratuit à partir de", 1, 100_000_000),
  estimatedDays: z.string().trim().max(40, "40 caractères maximum.").transform((s) => (s === "" ? null : s)),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Nom trop court.").max(60, "60 caractères maximum."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Adresse trop courte.")
    .max(60)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Adresse : lettres minuscules, chiffres et tirets."),
  position: int("Position", 0, 9999),
});