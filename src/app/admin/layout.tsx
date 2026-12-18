import type { Metadata } from "next";
import Link from "next/link";
import { hasRole, requireRole } from "@/lib/admin";

export const metadata: Metadata = { title: { default: "Administration", template: "%s · Administration" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("STAFF");
  const isAdmin = hasRole(user.role, "ADMIN");
  const link = "text-navy hover:text-brand";
  return (
    <div className="min-h-screen bg-soft">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/admin" className="text-lg font-extrabold text-brand">
              Manon<span className="text-navy">Shop</span> <span className="text-sm font-semibold text-muted">Admin</span>
            </Link>
            <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
              <Link href="/admin/commandes" className={link}>Commandes</Link>
              <Link href="/admin/produits" className={link}>Produits</Link>
              <Link href="/admin/avis" className={link}>Avis</Link>
              {isAdmin && <Link href="/admin/coupons" className={link}>Coupons</Link>}
              {isAdmin && <Link href="/admin/livraison" className={link}>Livraison</Link>}
              {isAdmin && <Link href="/admin/categories" className={link}>Catégories</Link>}
              {hasRole(user.role, "SUPER_ADMIN") && <Link href="/admin/utilisateurs" className={link}>Utilisateurs</Link>}
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-muted">{user.name ?? user.email}</span>
            <Link href="/" className="font-semibold text-brand hover:underline">Voir la boutique</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}