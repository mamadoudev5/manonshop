import type { Metadata } from "next";
import Link from "next/link";
import { PageShell, Prose } from "@/components/layout/page-shell";
import { SITE_INFO } from "@/lib/site-info";

export const metadata: Metadata = { title: "Mentions légales" };

export default function LegalNoticePage() {
  return (
    <PageShell title="Mentions légales">
      <Prose>
        <h2>Éditeur du site</h2>
        <p>
          Le site manonshop.com est édité par {SITE_INFO.owner || SITE_INFO.name}.
          {SITE_INFO.registration ? ` Immatriculation : ${SITE_INFO.registration}.` : ""}
        </p>
        <ul>
          {SITE_INFO.address && <li>Adresse : {SITE_INFO.address}</li>}
          {SITE_INFO.phone && <li>Téléphone : {SITE_INFO.phone}</li>}
          {SITE_INFO.email && <li>E-mail : {SITE_INFO.email}</li>}
          <li>Contact : <Link href="/contact">formulaire de contact</Link></li>
        </ul>
        <h2>Hébergement</h2>
        <p>Le site est hébergé par Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis. Les données sont stockées chez Supabase.</p>
        <h2>Propriété intellectuelle</h2>
        <p>Les textes, images, logos et éléments du site sont protégés. Toute reproduction sans autorisation écrite de l&apos;éditeur est interdite.</p>
        <h2>Responsabilité</h2>
        <p>
          Nous veillons à l&apos;exactitude des informations publiées (descriptions, prix, disponibilités) mais une erreur peut subsister.
          En cas d&apos;erreur manifeste de prix, nous vous contactons avant de traiter votre commande.
        </p>
      </Prose>
    </PageShell>
  );
}
