import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelOrderAction } from "@/app/compte/commandes/[orderNumber]/actions";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { orderStatusLabels } from "@/lib/order-status";
import { requireUser } from "@/lib/session";
import { formatFCFA } from "@/lib/utils";
import { getOrderByNumber } from "@/services/order.service";

export const metadata: Metadata = { title: "Détail de la commande" };

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ annulee?: string; annulation?: string }>;
}) {
  const user = await requireUser();
  const { orderNumber } = await params;
  const { annulee, annulation } = await searchParams;
  const order = await getOrderByNumber(orderNumber);
  // Une commande n'est visible que par son propriétaire.
  if (!order || order.userId !== user.id) notFound();

  return (
    <div className="max-w-2xl space-y-8">
      <Link href="/compte/commandes" className="text-sm font-semibold text-brand hover:underline">← Mes commandes</Link>
      <div>
        <h2 className="text-xl font-extrabold text-navy">{order.orderNumber}</h2>
        <p className="text-sm text-muted">
          Passée le {order.createdAt.toLocaleDateString("fr-FR")} · {orderStatusLabels[order.status] ?? order.status}
        </p>
      </div>

      {annulee && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Votre commande a été annulée.</p>}
      {annulation && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Cette commande ne peut plus être annulée en ligne : elle est déjà prise en charge. Contactez-nous.
        </p>
      )}

      <ul className="divide-y divide-line border-y border-line text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3 py-3">
            <span>{item.quantity} × {item.name}</span>
            <span className="font-semibold">{formatFCFA(item.lineTotal)}</span>
          </li>
        ))}
      </ul>
      <div className="space-y-1 text-sm">
        <p className="flex justify-between"><span className="text-muted">Sous-total</span><span>{formatFCFA(order.subtotal)}</span></p>
        {order.discountTotal > 0 && (
          <p className="flex justify-between text-emerald-600"><span>Réduction{order.couponCode ? ` (${order.couponCode})` : ""}</span><span>-{formatFCFA(order.discountTotal)}</span></p>
        )}
        <p className="flex justify-between"><span className="text-muted">Livraison</span><span>{order.deliveryFee === 0 ? "Offerte" : formatFCFA(order.deliveryFee)}</span></p>
        <p className="flex justify-between pt-2 text-base font-extrabold text-navy"><span>Total (paiement à la livraison)</span><span>{formatFCFA(order.total)}</span></p>
        <p className="text-xs text-muted">
          Paiement : {order.paymentStatus === "PAID" ? "encaissé à la livraison" : "à régler en espèces à la réception"}.
        </p>
      </div>

      <section>
        <h3 className="mb-3 text-sm font-bold text-navy">Suivi</h3>
        <ol className="space-y-3 border-l-2 border-line pl-4 text-sm">
          {order.history.map((h) => (
            <li key={h.id}>
              <p className="font-semibold text-navy">{orderStatusLabels[h.toStatus] ?? h.toStatus}</p>
              <p className="text-xs text-muted">{h.createdAt.toLocaleString("fr-FR")}</p>
            </li>
          ))}
        </ol>
      </section>

      {order.status === "PENDING" && (
        <form action={cancelOrderAction}>
          <input type="hidden" name="orderNumber" value={order.orderNumber} />
          <ConfirmButton
            message="Annuler cette commande ? Cette action est définitive."
            className="rounded-full border border-red-300 px-5 py-2.5 text-sm font-bold text-red-700 hover:bg-red-50"
          >
            Annuler ma commande
          </ConfirmButton>
          <p className="mt-2 text-xs text-muted">Possible tant que la commande n&apos;est pas confirmée par notre équipe.</p>
        </form>
      )}
    </div>
  );
}