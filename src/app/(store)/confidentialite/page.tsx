import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { SITE_INFO } from "@/lib/site-info";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function PrivacyPage() {
  return (
    <PageShell title="Politique de confidentialité">
      <Prose>
        <p>
          Cette page explique quelles données {SITE_INFO.name} collecte, pourquoi, et comment vous pouvez les contrôler. Le traitement des
          données personnelles au Mali est encadré par la loi n° 2013-015 du 21 mai 2013 et surveillé par l&apos;APDP (Autorité de
          protection des données à caractère personnel).
        </p>
        <h2>Données collectées</h2>
        <ul>
          <li>Commande : nom, téléphone, adresse de livraison, e-mail (facultatif), contenu de la commande, note éventuelle.</li>
          <li>Compte : nom, e-mail, mot de passe (stocké chiffré, jamais lisible) ou identité Google si vous vous connectez avec Google.</li>
          <li>Message de contact : nom, téléphone, e-mail (facultatif) et texte du message.</li>
          <li>Sécurité : adresse IP et événements techniques, uniquement pour limiter les abus (tentatives de connexion, spam).</li>
        </ul>
        <h2>Pourquoi</h2>
        <p>Traiter et livrer vos commandes, vous contacter à leur sujet, gérer votre compte, répondre à vos messages et protéger le site.</p>
        <h2>Qui y a accès</h2>
        <ul>
          <li>Notre équipe, pour traiter les commandes. Les nouvelles commandes et messages sont envoyés à l&apos;équipe via Telegram.</li>
          <li>Nos prestataires techniques : Vercel (hébergement), Supabase (base de données), Google (connexion Google), Telegram (notifications internes).</li>
        </ul>
        <p>Nous ne vendons pas vos données.</p>
        <h2>Cookies et stockage local</h2>
        <p>Le site utilise un cookie de connexion lorsque vous êtes connecté, et le stockage de votre navigateur pour garder votre panier. Nous n&apos;utilisons pas de cookies publicitaires.</p>
        <h2>Conservation</h2>
        <p>Les données de commande sont conservées le temps nécessaire à la gestion des commandes, des réclamations et de nos obligations comptables. Vous pouvez demander la suppression de votre compte.</p>
        <h2>Vos droits</h2>
        <p>
          Vous pouvez demander l&apos;accès à vos données, leur correction ou leur suppression via la page <Link href="/contact">Contact</Link>
          {SITE_INFO.email ? ` ou par e-mail à ${SITE_INFO.email}` : ""}. Vous pouvez aussi saisir l&apos;APDP.
        </p>
      </Prose>
    </PageShell>
  );
}
