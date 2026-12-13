"use client";

import Link from "next/link";
import { BagIcon } from "@/components/ui/icons";
import { useCart } from "@/hooks/use-cart";

export function CartBadge({ className }: { className?: string }) {
  const { count } = useCart();
  return (
    <Link href="/panier" aria-label={count > 0 ? `Mon panier, ${count} article(s)` : "Mon panier"} className={`relative ${className ?? ""}`}>
      <BagIcon />
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}