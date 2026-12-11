# ManonShop

Plateforme e-commerce (Mali, FCFA, français) — Next.js App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Auth.js, Cloudinary, Telegram.

## Démarrage

```bash
npm install
cp .env.example .env     # puis renseigner les valeurs
npm run dev
```

## Variables d'environnement

Voir `.env.example`. Les secrets ne vont **jamais** dans le frontend : seule `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` est publique. `.env` est ignoré par Git.

## Avancement

- [x] 1. Initialisation et configuration
- [x] 2. Architecture des dossiers
- [ ] 3. Design du frontend
- [ ] 4. Base de données et Prisma
- [ ] 5. Authentification Google et e-mail
- [ ] 6. Catalogue et gestion des produits
- [ ] 7. Panier et commandes
- [ ] 8. Paiement à la livraison
- [ ] 9. Bot Telegram
- [ ] 10. Tableau de bord administrateur
- [ ] 11. Tests et sécurité
- [ ] 12. Déploiement Vercel et domaine
