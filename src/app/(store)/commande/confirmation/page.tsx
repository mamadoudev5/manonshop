import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ClearCart } from "@/components/cart/clear-cart";
import { Container } from "@/components/ui/container";
import { orderStatusLabels } from "@/lib/order-status";
import { formatFCFA } from "@/lib/utils";
import { orderWhatsAppMessage, whatsappLink } from "@/lib/whatsapp";
import { getOrderByNumber } from "@/services/order.service";

export const metadata: Metadata = { title: "Commande enregistrée", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ConfirmationPage({ searchParams }: { searchParams: Promise<{ canal?: string }> }) {
  const { canal } = await searchParams;
  const orderNumber = (await cookies()).get("ms_last_order")?.value;
  if (!orderNumber) redirect("/boutique");
  const order = await getOrderByNumber(orderNumber);
  if (!order) redirect("/boutique");

  // Étape finale pour une commande passée avec le bouton WhatsApp : envoyer le message à la boutique.
  const whatsapp = canal === "whatsapp" ? whatsappLink(orderWhatsAppMessage(order)) : null;

  return (
    <Container className="max-w-2xl py-12">
      <ClearCart />
      <div className="rounded-3xl border border-line bg-white p-6 sm:p-10">
        <p className="text-sm font-bold text-emerald-600">Commande enregistrée</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-navy">Merci {order.customerName.split(" ")[0]} !</h1>
        <p className="mt-3 text-sm text-muted">
          Votre numéro de commande : <strong className="text-navy">{order.orderNumber}</strong>. Gardez-le pour toute question.
          Statut : {orderStatusLabels[order.status] ?? order.status}.
        </p>

        {whatsapp && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-sm font-bold text-emerald-800">Dernière étape : envoyez-nous votre commande sur WhatsApp</p>
            <p className="mt-1 text-sm text-emerald-900/80">
              Votre commande est déjà enregistrée. Le message est prêt, il suffit de l&apos;envoyer pour que nous la confirmions avec vous.
            </p>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex rounded-xl bg-[#128c4a] px-6 py-3 text-sm font-bold text-white hover:bg-[#0e7a3f]"
            >
              Ouvrir WhatsApp
            </a>
          </div>
        )}

        <ul className="mt-6 divide-y divide-line border-y border-line text-sm">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-3 py-3">
              <span>{item.quantity} × {item.name}</span>
              <span className="shrink-0 font-semibold">{formatFCFA(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1 text-sm">
          <p className="flex justify-between"><span className="text-muted">Sous-total</span><span>{formatFCFA(order.subtotal)}</span></p>
          {order.discountTotal > 0 && (
            <p className="flex justify-between text-emerald-600"><span>Réduction{order.couponCode ? ` (${order.couponCode})` : ""}</span><span>-{formatFCFA(order.discountTotal)}</span></p>
          )}
          <p className="flex justify-between"><span className="text-muted">Livraison</span><span>{order.deliveryFee === 0 ? "Offerte" : formatFCFA(order.deliveryFee)}</span></p>
          <p className="flex justify-between pt-2 text-lg font-extrabold text-navy"><span>À payer à la livraison</span><span>{formatFCFA(order.total)}</span></p>
        </div>

        <p className="mt-6 rounded-xl bg-soft px-4 py-3 text-sm text-muted">
          Livraison : {order.shippingDetails}{order.shippingNeighborhood ? `, ${order.shippingNeighborhood}` : ""}, {order.shippingCity}. Téléphone : {order.customerPhone}.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/boutique" className="rounded-lg bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark">Continuer mes achats</Link>
          <Link href="/compte/commandes" className="rounded-lg border border-line px-6 py-3 text-sm font-bold text-navy hover:border-brand hover:text-brand">Mes commandes</Link>
        </div>
      </div>
    </Container>
  );
}