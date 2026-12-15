import type { Metadata } from "next";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "À propos",
  description: "ManonShop, boutique en ligne de gadgets et d'électronique au Mali. Paiement à la livraison.",
};

export default function AboutPage() {
  return (
    <PageShell title="À propos de ManonShop" intro="Des gadgets et de l'électronique, livrés chez vous au Mali.">
      <Prose>
        <p>
          ManonShop est une boutique en ligne malienne spécialisée dans les gadgets et l&apos;électronique : audio, maison
          connectée, montres, accessoires et photo-vidéo.
        </p>
        <h2>Comment ça marche</h2>
        <ul>
          <li>Vous choisissez vos produits et passez commande, avec ou sans compte.</li>
          <li>Notre équipe confirme votre commande, puis la prépare.</li>
          <li>Vous payez en espèces à la réception de votre colis.</li>
        </ul>
        <h2>Nos engagements</h2>
        <ul>
          <li>Pas de paiement à l&apos;avance : vous payez à la livraison.</li>
          <li>Des prix en FCFA, frais de livraison affichés avant de valider.</li>
          <li>Un suivi de votre commande depuis votre compte.</li>
        </ul>
        <div className="pt-4">
          <ButtonLink href="/boutique">Découvrir la boutique</ButtonLink>
        </div>
      </Prose>
    </PageShell>
  );
}
