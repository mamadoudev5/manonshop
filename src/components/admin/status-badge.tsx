import { orderStatusLabels } from "@/lib/order-status";
import { cn } from "@/lib/utils";

const STYLE: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  PREPARING: "bg-indigo-50 text-indigo-700",
  SHIPPED: "bg-cyan-50 text-cyan-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-700",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-bold", STYLE[status] ?? "bg-soft text-muted")}>
      {orderStatusLabels[status] ?? status}
    </span>
  );
}