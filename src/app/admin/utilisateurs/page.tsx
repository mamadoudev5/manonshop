import type { Metadata } from "next";
import { inputClass } from "@/components/ui/form";
import { requireRole } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { updateUserAction } from "./actions";

export const metadata: Metadata = { title: "Utilisateurs" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;
const ROLE_LABEL = { CUSTOMER: "Client", STAFF: "Équipe", ADMIN: "Admin", SUPER_ADMIN: "Super admin" } as const;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; ok?: string; erreur?: string }>;
}) {
  const me = await requireRole("SUPER_ADMIN");
  const { q, page, ok, erreur } = await searchParams;
  const term = q?.trim().slice(0, 60);
  const current = Math.max(1, Number(page) || 1);
  const where = term ? { OR: [{ email: { contains: term, mode: "insensitive" as const } }, { name: { contains: term, mode: "insensitive" as const } }] } : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: [{ role: "desc" }, { createdAt: "desc" }],
      skip: (current - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true, _count: { select: { orders: true } } },
    }),
    prisma.user.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (p: number) => `/admin/utilisateurs?${new URLSearchParams({ ...(term ? { q: term } : {}), page: String(p) })}`;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Utilisateurs <span className="text-base font-semibold text-muted">({total})</span></h1>
      {ok && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Enregistré. Le nouveau rôle est actif immédiatement.</p>}
      {erreur && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>}

      <form className="flex gap-3">
        <input name="q" defaultValue={term} placeholder="E-mail ou nom" className={`${inputClass} max-w-xs`} />
        <button className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark">Chercher</button>
      </form>

      <div className="space-y-3">
        {users.map((u) => (
          <form key={u.id} action={updateUserAction} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-4 text-sm">
            <input type="hidden" name="id" value={u.id} />
            <div className="min-w-48 flex-1">
              <p className="font-semibold text-navy">{u.name ?? "—"} {u.id === me.id && <span className="text-xs text-muted">(vous)</span>}</p>
              <p className="text-xs text-muted">{u.email} · {u._count.orders} commande(s)</p>
            </div>
            <select name="role" defaultValue={u.role} disabled={u.id === me.id} className={`${inputClass} max-w-40`}>
              {Object.entries(ROLE_LABEL).map(([value, text]) => (
                <option key={value} value={value}>{text}</option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs font-semibold text-navy">
              <input type="checkbox" name="isActive" defaultChecked={u.isActive} disabled={u.id === me.id} /> Actif
            </label>
            {u.id !== me.id && (
              <button className="rounded-xl border border-line px-4 py-2.5 text-sm font-bold text-navy hover:border-brand">Enregistrer</button>
            )}
          </form>
        ))}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm font-semibold">
          {current > 1 && <a href={href(current - 1)} className="text-brand hover:underline">← Précédent</a>}
          <span className="text-muted">Page {current} / {pages}</span>
          {current < pages && <a href={href(current + 1)} className="text-brand hover:underline">Suivant →</a>}
        </div>
      )}
    </div>
  );
}