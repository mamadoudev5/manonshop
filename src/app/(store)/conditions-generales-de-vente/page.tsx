import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { SITE_INFO } from "@/lib/site-info";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function TermsPage() {
  const days = SITE_INFO.returnDays;
  return (
    <PageShell title="Conditions générales de vente">
      <Prose>
        <h2>1. Objet</h2>
        <p>
          Ces conditions régissent les ventes de produits réalisées sur manonshop.com entre {SITE_INFO.owner || SITE_INFO.name} et toute
          personne qui passe commande (le « client »). Passer commande vaut acceptation de ces conditions.
        </p>
        <h2>2. Produits et prix</h2>
        <p>Les prix sont indiqués en francs CFA (FCFA), toutes taxes comprises le cas échéant. Les frais de livraison sont affichés avant la validation de la commande. Les produits sont proposés dans la limite des stocks disponibles.</p>
        <h2>3. Commande</h2>
        <p>
          La commande est enregistrée quand le client valide son panier. Elle devient ferme après sa confirmation par notre équipe,
          généralement par téléphone. Nous pouvons refuser ou annuler une commande en cas d&apos;indisponibilité, d&apos;erreur de prix ou
          de coordonnées injoignables.
        </p>
        <h2>4. Paiement</h2>
        <p>Le paiement se fait uniquement en espèces, à la livraison. Aucun paiement n&apos;est demandé en ligne.</p>
        <h2>5. Livraison</h2>
        <p>
          La livraison est effectuée à l&apos;adresse indiquée par le client, dans la zone choisie. Les délais indiqués sont des estimations.
          Le client doit être joignable au numéro donné ; en cas d&apos;absence répétée, la commande peut être annulée.
        </p>
        <h2>6. Réception et réclamations</h2>
        <p>
          Nous vous conseillons de vérifier le colis à la réception, avant de payer. Si un produit est défectueux ou non conforme à la
          commande, {days ? `signalez-le dans un délai de ${days} jours` : "signalez-le rapidement"} via la page{" "}
          <Link href="/contact">Contact</Link>, en précisant votre numéro de commande. Nous proposons alors un échange ou une solution adaptée.
        </p>
        <h2>7. Annulation par le client</h2>
        <p>Le client peut annuler sa commande depuis son compte tant qu&apos;elle est « en attente de confirmation ». Ensuite, il doit nous contacter.</p>
        <h2>8. Données personnelles</h2>
        <p>Le traitement de vos données est décrit dans la <Link href="/confidentialite">politique de confidentialité</Link>.</p>
        <h2>9. Droit applicable</h2>
        <p>Ces conditions sont soumises au droit malien. En cas de litige, nous cherchons d&apos;abord une solution amiable.</p>
      </Prose>
    </PageShell>
  );
}
