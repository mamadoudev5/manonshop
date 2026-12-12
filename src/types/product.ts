export type Category = {
  slug: string;
  name: string;
  tagline: string;
};

/** Produit tel qu'affiché dans les cartes (liste, accueil, produits liés). */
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
  /** Adresse de la première photo, s'il y en a une. */
  imageUrl?: string | null;
  stock?: number;
};