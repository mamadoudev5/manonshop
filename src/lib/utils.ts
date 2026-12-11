import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Fusionne des classes Tailwind sans conflits. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** Formate un montant entier en FCFA : 12500 -> "12 500 FCFA". */
export function formatFCFA(amount: number): string {
  return `${fcfa.format(amount)} FCFA`.replace(/[  ]/g, " ");
}

/** Génère un slug URL à partir d'un texte (accents retirés). */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
