import type { Metadata } from "next";
import Link from "next/link";
import { orderStatusLabels } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { formatFCFA } from "@/lib/utils";

export const metadata: Metadata = { title: "Mes commandes" };

export default async function OrdersPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  if (orders.length === 0) {
    return <p className="text-sm text-muted">Vous n&apos;avez pas encore passé de commande.</p>;
  }

  return (
    <ul className="divide-y divide-line">
      {orders.map((order) => (
        <li key={order.id}>
          <Link href={`/compte/commandes/${order.orderNumber}`} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm hover:bg-soft/60">
            <div>
              <p className="font-bold text-navy">{order.orderNumber}</p>
              <p className="text-muted">{order.createdAt.toLocaleDateString("fr-FR")}</p>
            </div>
            <span className="rounded-full bg-soft px-3 py-1 text-xs font-semibold text-brand">
              {orderStatusLabels[order.status] ?? order.status}
            </span>
            <p className="font-bold text-navy">{formatFCFA(order.total)}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}