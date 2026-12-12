import type { Category, ProductSummary } from "@/types/product";

/**
 * DONNÉES DE DÉMONSTRATION — à remplacer par la base de données (modules 4 et 6).
 * Les noms et les prix ci-dessous sont des exemples, pas de vrais produits.
 */
export const categories: Category[] = [
  { slug: "audio", name: "Audio", tagline: "Son premium" },
  { slug: "maison-connectee", name: "Maison connectée", tagline: "Vie plus simple" },
  { slug: "montres", name: "Montres", tagline: "Suivi et style" },
  { slug: "accessoires", name: "Accessoires", tagline: "Pour votre appareil" },
  { slug: "photo-video", name: "Photo et vidéo", tagline: "Capturez le moment" },
];

export const demoProducts: ProductSummary[] = [
  { id: "d1", slug: "montre-connectee", name: "Montre connectée", price: 45000, category: "montres", isNew: true },
  { id: "d2", slug: "ecouteurs-sans-fil", name: "Écouteurs sans fil", price: 12750, oldPrice: 15000, category: "audio" },
  { id: "d3", slug: "enceinte-bluetooth", name: "Enceinte Bluetooth", price: 12500, category: "audio" },
  { id: "d4", slug: "chargeur-sans-fil", name: "Chargeur sans fil 3-en-1", price: 20000, category: "accessoires", isNew: true },
  { id: "d5", slug: "drone-camera-4k", name: "Drone caméra 4K", price: 150000, category: "photo-video" },
  { id: "d6", slug: "stabilisateur-smartphone", name: "Stabilisateur smartphone", price: 30000, oldPrice: 36000, category: "photo-video" },
  { id: "d7", slug: "ampoule-connectee", name: "Ampoule connectée", price: 6000, category: "maison-connectee" },
  { id: "d8", slug: "camera-surveillance", name: "Caméra de surveillance", price: 25000, category: "maison-connectee", isNew: true },
];