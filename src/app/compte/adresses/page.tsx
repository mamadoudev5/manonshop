import type { Metadata } from "next";
import { AddressForm } from "@/components/account/forms";
import { deleteAddressAction, setDefaultAddressAction } from "@/app/compte/actions";
import { requireUser } from "@/lib/session";
import { listAddresses } from "@/services/user.service";

export const metadata: Metadata = { title: "Mes adresses" };

export default async function AddressesPage() {
  const user = await requireUser();
  const addresses = await listAddresses(user.id);

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-4 text-lg font-bold text-navy">Mes adresses de livraison</h2>
        {addresses.length === 0 ? (
          <p className="text-sm text-muted">Aucune adresse enregistrée.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {addresses.map((a) => (
              <li key={a.id} className="rounded-2xl border border-line p-4 text-sm">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-navy">{a.label}</p>
                  {a.isDefault && (
                    <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-semibold text-brand">Par défaut</span>
                  )}
                </div>
                <p className="mt-2 text-muted">
                  {a.fullName} · {a.phone}
                  <br />
                  {a.details}
                  {a.neighborhood ? `, ${a.neighborhood}` : ""}, {a.city}
                </p>
                <div className="mt-3 flex gap-3">
                  {!a.isDefault && (
                    <form action={setDefaultAddressAction}>
                      <input type="hidden" name="id" value={a.id} />
                      <button className="font-semibold text-brand hover:underline">Définir par défaut</button>
                    </form>
                  )}
                  <form action={deleteAddressAction}>
                    <input type="hidden" name="id" value={a.id} />
                    <button className="font-semibold text-red-600 hover:underline">Supprimer</button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="max-w-xl">
        <h2 className="mb-4 text-lg font-bold text-navy">Ajouter une adresse</h2>
        <AddressForm />
      </section>
    </div>
  );
}