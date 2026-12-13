/** Ce que le navigateur retient du panier : seulement l'identifiant et la quantité (jamais le prix). */
export type CartItem = { productId: string; quantity: number };

/** Ligne de panier avec les données actuelles de la base. */
export type PricedLine = {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  unitPrice: number;
  stock: number;
};