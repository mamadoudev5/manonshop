export type Category = {
  slug: string;
  name: string;
  tagline: string;
};

/** Produit tel qu'affiché dans les cartes. Sera remplacé par le modèle Prisma (module 4/6). */
export type ProductSummary = {
  id: string;
  slug: string;
  name: string;
  /** Prix en FCFA (entier). */
  price: number;
  /** Ancien prix en FCFA, présent seulement si le produit est en promotion. */
  oldPrice?: number;
  category: string;
  isNew?: boolean;
};