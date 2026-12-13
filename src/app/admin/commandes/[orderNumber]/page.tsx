import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/admin/status-badge";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { orderStatusLabels } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";
import { formatFCFA } from "@/lib/utils";
import { ALLOWED_TRANSITIONS } from "@/services/order-status.service";
import { adminChangeStatusAction } from "./actions";

export const metadata: Metadata = { title: "Commande" };
export const dynamic = "force-dynamic";

const ACTION_LABEL: Record<string, string> = {
  CONFIRMED: "Confirmer",
  PREPARING: "Mettre en préparation",
  SHIPPED: "Marquer expédiée",
  DELIVERED: "Marquer livrée (encaissée)",
  CANCELLED: "Annuler la commande",
};

const fmt = (d: Date) => d.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "UTC" });

export default async function AdminOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ ok?: string; erreur?: string }>;
}) {
  const { orderNumber } = await params;
  const { ok, erreur } = await searchParams;
  const order = await prisma.order.findUnique({
    where: { orderNumber: decodeURIComponent(orderNumber) },
    include: { items: true, history: { orderBy: { createdAt: "asc" } }, payments: true },
  });
  if (!order) notFound();
  const next = ALLOWED_TRANSITIONS[order.status];

  return (
    <div className="space-y-6">
      <Link href="/admin/commandes" className="text-sm font-semibold text-brand hover:underline">← Commandes</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-extrabold text-navy">{order.orderNumber}</h1>
        <StatusBadge status={order.status} />
        <span className="text-sm text-muted">{fmt(order.createdAt)} (UTC)</span>
      </div>

      {ok && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Statut mis à jour.</p>}
      {erreur && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">Changement impossible : la commande a déjà changé d&apos;état. Page actualisée.</p>}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="mb-3 font-bold text-navy">Articles</h2>
            <ul className="divide-y divide-line text-sm">
              {order.items.map((i) => (
                <li key={i.id} className="flex justify-between gap-4 py-2">
                  <span>{i.name} × {i.quantity}</span>
                  <span className="font-semibold">{formatFCFA(i.lineTotal)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Sous-total</dt><dd>{formatFCFA(order.subtotal)}</dd></div>
              {order.discountTotal > 0 && (
                <div className="flex justify-between"><dt className="text-muted">Remise {order.couponCode ?? ""}</dt><dd>-{formatFCFA(order.discountTotal)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-muted">Livraison</dt><dd>{formatFCFA(order.deliveryFee)}</dd></div>
              <div className="flex justify-between text-base font-extrabold text-navy"><dt>Total à encaisser</dt><dd>{formatFCFA(order.total)}</dd></div>
            </dl>
            <p className="mt-3 text-xs text-muted">
              Paiement à la livraison · {order.paymentStatus === "PAID" ? "encaissé" : "non encaissé"}
            </p>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="mb-3 font-bold text-navy">Historique</h2>
            <ol className="space-y-2 text-sm">
              {order.history.map((h) => (
                <li key={h.id} className="flex flex-wrap justify-between gap-2">
                  <span>
                    {h.fromStatus ? `${orderStatusLabels[h.fromStatus]} → ` : ""}
                    <strong>{orderStatusLabels[h.toStatus]}</strong>
                    {h.note ? <span className="text-muted"> · {h.note}</span> : null}
                  </span>
                  <span className="text-xs text-muted">{fmt(h.createdAt)} · {h.actor}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-white p-5 text-sm">
            <h2 className="mb-3 font-bold text-navy">Client</h2>
            <p className="font-semibold">{order.customerName}</p>
            <p><a href={`tel:${order.customerPhone}`} className="text-brand hover:underline">{order.customerPhone}</a></p>
            {order.customerEmail && <p className="text-muted">{order.customerEmail}</p>}
            <h2 className="mb-1 mt-4 font-bold text-navy">Livraison</h2>
            <p>{order.shippingCity}{order.shippingNeighborhood ? `, ${order.shippingNeighborhood}` : ""}</p>
            <p className="text-muted">{order.shippingDetails}</p>
            {order.notes && (<><h2 className="mb-1 mt-4 font-bold text-navy">Note du client</h2><p className="text-muted">{order.notes}</p></>)}
          </section>

          {next.length > 0 && (
            <section className="space-y-2 rounded-2xl border border-line bg-white p-5">
              <h2 className="mb-1 font-bold text-navy">Actions</h2>
              {next.map((to) => (
                <form key={to} action={adminChangeStatusAction}>
                  <input type="hidden" name="orderNumber" value={order.orderNumber} />
                  <input type="hidden" name="to" value={to} />
                  <ConfirmButton
                    message={to === "CANCELLED" ? "Annuler cette commande ? Le stock sera remis en vente." : `${ACTION_LABEL[to]} ?`}
                    className={`w-full rounded-xl px-4 py-3 text-sm font-bold ${to === "CANCELLED" ? "border border-red-300 text-red-600 hover:bg-red-50" : "bg-brand text-white hover:bg-brand-dark"}`}
                  >
                    {ACTION_LABEL[to]}
                  </ConfirmButton>
                </form>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}