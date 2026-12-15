import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/page-shell";
import { prisma } from "@/lib/prisma";
import { formatFCFA } from "@/lib/utils";

export const metadata: Metadata = { title: "Questions fréquentes", description: "Paiement, livraison, suivi et annulation de commande sur ManonShop." };
export const dynamic = "force-dynamic";

async function loadZones() {
  try {
    return await prisma.deliveryZone.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
  } catch {
    return [];
  }
}

export default async function FaqPage() {
  const zones = await loadZones();
  const items: { q: string; a: React.ReactNode }[] = [
    { q: "Comment payer ma commande ?", a: "Le paiement se fait en espèces à la livraison, quand vous recevez votre colis. Aucun paiement en ligne n'est demandé." },
    {
      q: "Quels sont les frais et délais de livraison ?",
      a: zones.length > 0 ? (
        <>
          <p>Les frais dépendent de votre zone. Ils sont affichés avant la validation de la commande.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {zones.map((z) => (
              <li key={z.id}>
                {z.name} : {formatFCFA(z.fee)}
                {z.freeAbove ? `, gratuit dès ${formatFCFA(z.freeAbove)} d'achats` : ""}
                {z.estimatedDays ? ` (délai : ${z.estimatedDays})` : ""}
              </li>
            ))}
          </ul>
        </>
      ) : "Les frais dépendent de votre zone. Ils sont affichés avant la validation de la commande.",
    },
    { q: "Dois-je créer un compte pour commander ?", a: "Non, vous pouvez commander sans compte. Avec un compte, vous retrouvez l'historique et le suivi de vos commandes, vos favoris et vos adresses." },
    {
      q: "Comment suivre ma commande ?",
      a: (
        <>
          Connectez-vous à <Link href="/compte/commandes" className="font-semibold text-brand underline">votre compte</Link> : chaque commande affiche son état (en attente, confirmée, en préparation, expédiée, livrée). Sans compte, notre équipe vous contacte par téléphone pour confirmer votre commande.
        </>
      ),
    },
    { q: "Puis-je annuler ma commande ?", a: "Oui, depuis votre compte, tant que la commande est « en attente de confirmation ». Une fois confirmée, contactez-nous le plus vite possible." },
    { q: "Comment utiliser un code promo ?", a: "Saisissez votre code dans le champ « Code promo » au moment de valider la commande. La réduction s'applique au prix des produits, pas à la livraison." },
    { q: "Un produit est indisponible, que faire ?", a: "Le stock est mis à jour en temps réel. Si un produit est épuisé, il ne peut pas être commandé. Revenez plus tard ou contactez-nous." },
    { q: "Comment vous contacter ?", a: <><Link href="/contact" className="font-semibold text-brand underline">Utilisez le formulaire de contact</Link>. Nous vous répondons par téléphone.</> },
  ];

  return (
    <PageShell title="Questions fréquentes">
      <div className="divide-y divide-line rounded-2xl border border-line bg-white">
        {items.map((item) => (
          <details key={item.q} className="group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-navy">
              {item.q}
              <span aria-hidden className="text-brand transition group-open:rotate-45">+</span>
            </summary>
            <div className="mt-3 text-[15px] leading-relaxed text-muted">{item.a}</div>
          </details>
        ))}
      </div>
    </PageShell>
  );
}
