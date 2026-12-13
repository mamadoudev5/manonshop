import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { orderStatusLabels } from "@/lib/order-status";
import { requireUser } from "@/lib/session";
import { formatFCFA } from "@/lib/utils";
import { getOrderByNumber } from "@/services/order.service";

export const metadata: Metadata = { title: "Détail de la commande" };

export default async function OrderDetailPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const user = await requireUser();
  const { orderNumber } = await params;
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
        <p className="flex justify-between"><span className="text-muted">Livraison</span><span>{order.deliveryFee === 0 ? "Offerte" : formatFCFA(order.deliveryFee)}</span></p>
        <p className="flex justify-between pt-2 text-base font-extrabold text-navy"><span>Total (paiement à la livraison)</span><span>{formatFCFA(order.total)}</span></p>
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
    </div>
  );
}