import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/admin";

export const metadata: Metadata = { title: { default: "Administration", template: "%s · Administration" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("STAFF");
  return (
    <div className="min-h-screen bg-soft">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-5">
            <span className="text-lg font-extrabold text-brand">
              Manon<span className="text-navy">Shop</span> <span className="text-sm font-semibold text-muted">Admin</span>
            </span>
            <nav className="flex gap-4 text-sm font-semibold">
              <Link href="/admin/produits" className="text-navy hover:text-brand">
                Produits
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-muted">{user.name ?? user.email}</span>
            <Link href="/" className="font-semibold text-brand hover:underline">
              Voir la boutique
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}