/**
 * Produits d'EXEMPLE pour tester le site avant l'import des vrais produits.
 *   Créer     : npx tsx scripts/seed-demo-products.ts
 *   Supprimer : npx tsx scripts/seed-demo-products.ts --supprimer
 * Tous les produits d'exemple ont une référence (SKU) qui commence par "DEMO-".
 * Sans photo : ajoutez-en depuis l'administration (Produits > Modifier).
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type Demo = {
  sku: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  featured?: boolean;
  description: string;
};

const products: Demo[] = [
  { sku: "DEMO-001", slug: "ecouteurs-bluetooth-sans-fil", name: "Écouteurs Bluetooth sans fil", category: "audio", price: 12500, compareAtPrice: 16000, stock: 30, featured: true, description: "Écouteurs sans fil avec étui de charge. Autonomie jusqu'à 20 heures avec l'étui, connexion Bluetooth 5.3 et micro intégré pour les appels." },
  { sku: "DEMO-002", slug: "casque-bluetooth-pliable", name: "Casque Bluetooth pliable", category: "audio", price: 18000, stock: 20, description: "Casque confortable et pliable, coussinets souples. Fonctionne en Bluetooth ou avec le câble audio fourni." },
  { sku: "DEMO-003", slug: "enceinte-bluetooth-portable", name: "Enceinte Bluetooth portable", category: "audio", price: 15000, compareAtPrice: 19000, stock: 25, featured: true, description: "Enceinte portable résistante aux éclaboussures. Son puissant, autonomie d'environ 8 heures, recharge par USB-C." },
  { sku: "DEMO-004", slug: "ampoule-connectee-wifi", name: "Ampoule connectée Wi-Fi", category: "maison-connectee", price: 6500, stock: 40, description: "Ampoule LED couleur contrôlable depuis le téléphone : intensité, couleurs et programmation. Culot E27." },
  { sku: "DEMO-005", slug: "prise-connectee-wifi", name: "Prise connectée Wi-Fi", category: "maison-connectee", price: 7500, stock: 35, description: "Allumez et éteignez vos appareils à distance depuis le téléphone et programmez des horaires." },
  { sku: "DEMO-006", slug: "montre-connectee-sport", name: "Montre connectée sport", category: "montres", price: 22000, compareAtPrice: 28000, stock: 15, featured: true, description: "Suivi des pas, du sommeil et du rythme cardiaque, notifications du téléphone, plusieurs modes sport. Étanche au quotidien." },
  { sku: "DEMO-007", slug: "bracelet-connecte-fitness", name: "Bracelet connecté fitness", category: "montres", price: 9500, stock: 30, description: "Bracelet léger pour suivre l'activité et le sommeil, écran couleur, autonomie de plusieurs jours." },
  { sku: "DEMO-008", slug: "chargeur-rapide-20w-usb-c", name: "Chargeur rapide 20W USB-C", category: "accessoires", price: 4500, stock: 60, description: "Chargeur mural compact 20W avec port USB-C pour une charge rapide du téléphone." },
  { sku: "DEMO-009", slug: "cable-usb-c-renforce-1m", name: "Câble USB-C renforcé 1 m", category: "accessoires", price: 2000, stock: 80, description: "Câble tressé résistant, charge et transfert de données, longueur 1 mètre." },
  { sku: "DEMO-010", slug: "batterie-externe-10000-mah", name: "Batterie externe 10 000 mAh", category: "accessoires", price: 11000, compareAtPrice: 14000, stock: 25, description: "Batterie externe fine avec deux sorties USB et une entrée USB-C. Recharge un téléphone environ deux fois." },
  { sku: "DEMO-011", slug: "support-telephone-voiture", name: "Support téléphone pour voiture", category: "accessoires", price: 3500, stock: 4, description: "Support réglable à fixer sur la grille d'aération, compatible avec la plupart des téléphones." },
  { sku: "DEMO-012", slug: "camera-de-surveillance-wifi", name: "Caméra de surveillance Wi-Fi", category: "photo-video", price: 19500, stock: 12, featured: true, description: "Caméra intérieure Full HD avec vision de nuit, détection de mouvement et visionnage sur téléphone." },
  { sku: "DEMO-013", slug: "ring-light-trepied-telephone", name: "Ring light avec trépied", category: "photo-video", price: 8500, stock: 18, description: "Lumière annulaire réglable avec trépied et support téléphone, idéale pour vidéos et photos." },
  { sku: "DEMO-014", slug: "microphone-cravate-sans-fil", name: "Microphone cravate sans fil", category: "photo-video", price: 13500, stock: 0, description: "Kit micro cravate sans fil pour téléphone, utile pour interviews et vidéos. Produit actuellement en rupture de stock." },
];

async function remove() {
  const { count } = await prisma.product.deleteMany({ where: { sku: { startsWith: "DEMO-" } } });
  console.log(`${count} produit(s) d'exemple supprimé(s).`);
}

async function create() {
  const cats = await prisma.category.findMany({ select: { id: true, slug: true } });
  const bySlug = new Map(cats.map((c) => [c.slug, c.id]));
  if (bySlug.size === 0) throw new Error("Aucune catégorie : lancez d'abord « npx prisma db seed ».");

  let done = 0;
  for (const p of products) {
    const categoryId = bySlug.get(p.category);
    if (!categoryId) {
      console.warn(`Catégorie « ${p.category} » introuvable, produit ignoré : ${p.name}`);
      continue;
    }
    const data = {
      name: p.name,
      description: p.description,
      price: p.price,
      compareAtPrice: p.compareAtPrice ?? null,
      sku: p.sku,
      stock: p.stock,
      isActive: true,
      isFeatured: p.featured ?? false,
      categoryId,
    };
    await prisma.product.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } });
    done += 1;
  }
  console.log(`${done} produit(s) d'exemple prêts.`);
}

(process.argv.includes("--supprimer") ? remove() : create())
  .catch((e) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
