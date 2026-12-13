import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const categories = [
  { slug: "audio", name: "Audio", description: "Son premium" },
  { slug: "maison-connectee", name: "Maison connectée", description: "Vie plus simple" },
  { slug: "montres", name: "Montres", description: "Suivi et style" },
  { slug: "accessoires", name: "Accessoires", description: "Pour votre appareil" },
  { slug: "photo-video", name: "Photo et vidéo", description: "Capturez le moment" },
];

async function main() {
  // Catégories de départ (modifiables ensuite depuis l'administration).
  for (const [position, c] of categories.entries()) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: { ...c, position },
    });
  }

  // Compte propriétaire, créé seulement si les deux variables sont renseignées.
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (email && password) {
    if (password.length < 10) {
      throw new Error("SEED_ADMIN_PASSWORD doit contenir au moins 10 caractères.");
    }
    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.user.upsert({
      where: { email },
      update: { role: Role.SUPER_ADMIN, passwordHash },
      create: { email, name: "Administrateur", role: Role.SUPER_ADMIN, passwordHash, emailVerified: new Date() },
    });
    console.log(`Compte administrateur prêt : ${email}`);
  } else {
    console.log("SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD absents : aucun compte administrateur créé.");
  }

  // Administrateur Telegram autorisé.
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID?.trim();
  if (chatId) {
    await prisma.telegramAdmin.upsert({
      where: { chatId },
      update: { isActive: true },
      create: { chatId, name: "Propriétaire" },
    });
    console.log("Administrateur Telegram enregistré.");
  }

  // Réglages du site.
  const settings = [
    { key: "siteName", value: "ManonShop" },
    { key: "currency", value: "FCFA" },
  ];
  for (const s of settings) {
    await prisma.siteSetting.upsert({ where: { key: s.key }, update: {}, create: s });
  }

    // Zones de livraison : valeurs de DÉPART à ajuster (Prisma Studio : npx prisma studio).
  const zones = [
    { name: "Bamako", fee: 1500 },
    { name: "Hors Bamako", fee: 3000 },
  ];
  for (const zone of zones) {
    await prisma.deliveryZone.upsert({ where: { name: zone.name }, update: {}, create: zone });
  }

  console.log("Seed terminé.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());