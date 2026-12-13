import type { Metadata } from "next";
import { inputClass } from "@/components/ui/form";
import { requireRole } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { createZoneAction, toggleZoneAction, updateZoneAction } from "./actions";

export const metadata: Metadata = { title: "Livraison" };
export const dynamic = "force-dynamic";

export default async function AdminDeliveryPage({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  await requireRole("ADMIN");
  const { ok, erreur } = await searchParams;
  const zones = await prisma.deliveryZone.findMany({ orderBy: { name: "asc" } });
  const label = "mb-1 block text-xs font-semibold text-navy";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Zones de livraison</h1>
      <p className="text-sm text-muted">Le client choisit une zone à la commande. Sans zone active, la commande est bloquée.</p>
      {ok && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Enregistré.</p>}
      {erreur && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{erreur}</p>}

      <form action={createZoneAction} className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2 lg:grid-cols-5">
        <div><label className={label}>Nom</label><input name="name" required className={inputClass} /></div>
        <div><label className={label}>Frais (FCFA)</label><input name="fee" required inputMode="numeric" className={inputClass} /></div>
        <div><label className={label}>Gratuit dès (FCFA)</label><input name="freeAbove" inputMode="numeric" className={inputClass} /></div>
        <div><label className={label}>Délai</label><input name="estimatedDays" placeholder="24 h" className={inputClass} /></div>
        <div className="flex items-end"><button className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white hover:bg-brand-dark">Ajouter</button></div>
      </form>

      <div className="space-y-3">
        {zones.map((z) => (
          <div key={z.id} className="rounded-2xl border border-line bg-white p-4">
            <form action={updateZoneAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <input type="hidden" name="id" value={z.id} />
              <input name="name" defaultValue={z.name} aria-label="Nom" className={inputClass} />
              <input name="fee" defaultValue={String(z.fee)} inputMode="numeric" aria-label="Frais" className={inputClass} />
              <input name="freeAbove" defaultValue={z.freeAbove ? String(z.freeAbove) : ""} inputMode="numeric" placeholder="Gratuit dès" aria-label="Gratuit dès" className={inputClass} />
              <input name="estimatedDays" defaultValue={z.estimatedDays ?? ""} placeholder="Délai" aria-label="Délai" className={inputClass} />
              <button className="rounded-xl border border-line px-4 py-3 text-sm font-bold text-navy hover:border-brand">Enregistrer</button>
            </form>
            <form action={toggleZoneAction} className="mt-2 flex items-center gap-3 text-xs">
              <input type="hidden" name="id" value={z.id} />
              <span className={z.isActive ? "font-semibold text-emerald-600" : "font-semibold text-muted"}>{z.isActive ? "Active" : "Désactivée"}</span>
              <button className="font-semibold text-brand hover:underline">{z.isActive ? "Désactiver" : "Activer"}</button>
            </form>
          </div>
        ))}
        {zones.length === 0 && <p className="text-sm text-muted">Aucune zone.</p>}
      </div>
    </div>
  );
}