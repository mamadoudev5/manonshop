import type { Metadata } from "next";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { inputClass } from "@/components/ui/form";
import { requireRole } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { formatFCFA } from "@/lib/utils";
import { createCouponAction, deleteCouponAction, toggleCouponAction } from "./actions";

export const metadata: Metadata = { title: "Coupons" };
export const dynamic = "force-dynamic";

const day = (d: Date | null) => (d ? d.toLocaleDateString("fr-FR", { timeZone: "UTC" }) : "—");

export default async function AdminCouponsPage({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  await requireRole("ADMIN");
  const { ok, erreur } = await searchParams;
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });
  const label = "mb-1 block text-xs font-semibold text-navy";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Codes promo</h1>
      {ok && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Enregistré.</p>}
      {erreur && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>}

      <form action={createCouponAction} className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div><label className={label}>Code</label><input name="code" required placeholder="BIENVENUE10" className={inputClass} /></div>
        <div>
          <label className={label}>Type</label>
          <select name="type" className={inputClass}><option value="PERCENT">Pourcentage (%)</option><option value="FIXED">Montant fixe (FCFA)</option></select>
        </div>
        <div><label className={label}>Valeur</label><input name="value" required inputMode="numeric" placeholder="10" className={inputClass} /></div>
        <div><label className={label}>Commande minimum (FCFA)</label><input name="minOrderAmount" inputMode="numeric" className={inputClass} /></div>
        <div><label className={label}>Utilisations max</label><input name="maxUses" inputMode="numeric" className={inputClass} /></div>
        <div><label className={label}>Début</label><input name="startsAt" type="date" className={inputClass} /></div>
        <div><label className={label}>Fin (incluse)</label><input name="endsAt" type="date" className={inputClass} /></div>
        <div className="flex items-end"><button className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark">Créer</button></div>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="border-b border-line text-left text-xs uppercase text-muted">
            <tr><th className="p-4">Code</th><th className="p-4">Remise</th><th className="p-4">Minimum</th><th className="p-4">Utilisé</th><th className="p-4">Période</th><th className="p-4" /></tr>
          </thead>
          <tbody>
            {coupons.length === 0 && <tr><td colSpan={6} className="p-5 text-muted">Aucun coupon.</td></tr>}
            {coupons.map((c) => (
              <tr key={c.id} className="border-b border-line last:border-0">
                <td className="p-4 font-bold">{c.code}{!c.isActive && <span className="ml-2 rounded-full bg-soft px-2 py-0.5 text-xs text-muted">désactivé</span>}</td>
                <td className="p-4">{c.type === "PERCENT" ? `${c.value} %` : formatFCFA(c.value)}</td>
                <td className="p-4">{c.minOrderAmount ? formatFCFA(c.minOrderAmount) : "—"}</td>
                <td className="p-4">{c.usedCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                <td className="p-4 text-muted">{day(c.startsAt)} → {day(c.endsAt)}</td>
                <td className="flex gap-2 p-4">
                  <form action={toggleCouponAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <button className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-navy hover:border-brand">{c.isActive ? "Désactiver" : "Activer"}</button>
                  </form>
                  <form action={deleteCouponAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message={`Supprimer le code ${c.code} ?`} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50">Supprimer</ConfirmButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}