"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const links = [
  { href: "/compte/profil", label: "Profil" },
  { href: "/compte/adresses", label: "Adresses" },
  { href: "/compte/commandes", label: "Commandes" },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-2 overflow-x-auto" aria-label="Espace client">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            "whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition",
            pathname.startsWith(link.href) ? "bg-brand text-white" : "bg-soft text-navy hover:bg-line",
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}