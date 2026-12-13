import type { Metadata } from "next";
import type { OrderStatus, Prisma } from "@prisma/client";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/status-badge";
import { inputClass } from "@/components/ui/form";
import { orderStatusLabels } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";
import { formatFCFA } from "@/lib/utils";

export const metadata: Metadata = { title: "Commandes" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
const STATUSES = Object.keys(orderStatusLabels) as OrderStatus[];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string; q?: string; page?: string }>;
}) {
  const { statut, q, page } = await searchParams;
  const status = STATUSES.find((s) => s === statut);
  const term = q?.trim().slice(0, 60);
  const current = Math.max(1, Number(page) || 1);

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status } : {}),
    ...(term
      ? {
          OR: [
            { orderNumber: { contains: term, mode: "insensitive" } },
            { customerName: { contains: term, mode: "insensitive" } },
            { customerPhone: { contains: term } },
          ],
        }
      : {}),
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (current - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { orderNumber: true, customerName: true, customerPhone: true, total: true, status: true, createdAt: true },
    }),
    prisma.order.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p: number) =>
    `/admin/commandes?${new URLSearchParams({ ...(status ? { statut: status } : {}), ...(term ? { q: term } : {}), page: String(p) })}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Commandes <span className="text-base font-semibold text-muted">({total})</span></h1>

      <form className="flex flex-wrap gap-3">
        <input name="q" defaultValue={term} placeholder="N°, nom ou téléphone" className={`${inputClass} max-w-xs`} />
        <select name="statut" defaultValue={status ?? ""} className={`${inputClass} max-w-48`}>
          <option value="">Tous les statuts</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{orderStatusLabels[s]}</option>
          ))}
        </select>
        <button className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark">Filtrer</button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-left text-xs uppercase text-muted">
            <tr>
              <th className="p-4">N°</th><th className="p-4">Client</th><th className="p-4">Total</th><th className="p-4">Statut</th><th className="p-4">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.length === 0 && (
              <tr><td colSpan={5} className="p-5 text-muted">Aucune commande.</td></tr>
            )}
            {orders.map((o) => (
              <tr key={o.orderNumber} className="border-b border-line last:border-0">
                <td className="p-4 font-semibold">
                  <Link href={`/admin/commandes/${o.orderNumber}`} className="text-brand hover:underline">{o.orderNumber}</Link>
                </td>
                <td className="p-4">{o.customerName}<br /><span className="text-xs text-muted">{o.customerPhone}</span></td>
                <td className="p-4">{formatFCFA(o.total)}</td>
                <td className="p-4"><StatusBadge status={o.status} /></td>
                <td className="p-4 text-muted">{o.createdAt.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "UTC" })}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm font-semibold">
          {current > 1 && <Link href={href(current - 1)} className="text-brand hover:underline">← Précédent</Link>}
          <span className="text-muted">Page {current} / {pages}</span>
          {current < pages && <Link href={href(current + 1)} className="text-brand hover:underline">Suivant →</Link>}
        </div>
      )}
    </div>
  );
}