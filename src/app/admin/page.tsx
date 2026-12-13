import Link from "next/link";
import { StatusBadge } from "@/components/admin/status-badge";
import { prisma } from "@/lib/prisma";
import { formatFCFA } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminHome() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const d30 = new Date(today.getTime() - 29 * 86400000);

  const [pending, todayCount, revenue, products, recent] = await Promise.all([
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { createdAt: { gte: today }, status: { not: "CANCELLED" } } }),
    prisma.order.aggregate({ where: { createdAt: { gte: d30 }, status: "DELIVERED" }, _sum: { total: true }, _count: true }),
    prisma.product.findMany({ where: { isActive: true }, select: { stock: true, lowStockThreshold: true } }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: { orderNumber: true, customerName: true, total: true, status: true, createdAt: true },
    }),
  ]);
  const lowStock = products.filter((p) => p.stock <= p.lowStockThreshold).length;

  const cards = [
    { label: "À confirmer", value: String(pending), href: "/admin/commandes?statut=PENDING", alert: pending > 0 },
    { label: "Commandes aujourd'hui", value: String(todayCount), href: "/admin/commandes" },
    { label: "Livré sur 30 jours", value: formatFCFA(revenue._sum.total ?? 0), sub: `${revenue._count} commande(s)`, href: "/admin/commandes?statut=DELIVERED" },
    { label: "Stock bas", value: String(lowStock), href: "/admin/produits", alert: lowStock > 0 },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold text-navy">Tableau de bord</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl border border-line bg-white p-5 transition hover:border-brand">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{c.label}</p>
            <p className={`mt-2 text-2xl font-extrabold ${c.alert ? "text-accent" : "text-navy"}`}>{c.value}</p>
            {c.sub && <p className="mt-1 text-xs text-muted">{c.sub}</p>}
          </Link>
        ))}
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-navy">Dernières commandes</h2>
          <Link href="/admin/commandes" className="text-sm font-semibold text-brand hover:underline">Tout voir</Link>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <tbody>
              {recent.length === 0 && (
                <tr><td className="p-5 text-muted">Aucune commande pour le moment.</td></tr>
              )}
              {recent.map((o) => (
                <tr key={o.orderNumber} className="border-b border-line last:border-0">
                  <td className="p-4 font-semibold">
                    <Link href={`/admin/commandes/${o.orderNumber}`} className="text-brand hover:underline">{o.orderNumber}</Link>
                  </td>
                  <td className="p-4">{o.customerName}</td>
                  <td className="p-4">{formatFCFA(o.total)}</td>
                  <td className="p-4"><StatusBadge status={o.status} /></td>
                  <td className="p-4 text-muted">{o.createdAt.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "UTC" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}