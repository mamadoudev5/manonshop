"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { checkCouponAction, placeOrderAction } from "@/app/(store)/commande/actions";
import { FormMessage, inputClass, SubmitButton, TextField } from "@/components/ui/form";
import { useCartPricing } from "@/hooks/use-cart-pricing";
import { formatFCFA } from "@/lib/utils";

type Zone = { id: string; name: string; fee: number; freeAbove: number | null; estimatedDays: string | null };
type Props = {
  zones: Zone[];
  idempotencyKey: string;
  defaults: { name: string; phone: string; email: string; neighborhood: string; details: string };
  loggedIn: boolean;
  whatsappEnabled: boolean;
};

function WhatsAppSubmit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      name="channel"
      value="whatsapp"
      disabled={pending}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#128c4a] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0e7a3f] disabled:cursor-not-allowed disabled:opacity-60"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.4-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.1.1.6-.1 1.2z" />
      </svg>
      {pending ? "Patientez…" : "Commander par WhatsApp"}
    </button>
  );
}

export function CheckoutForm({ zones, idempotencyKey, defaults, loggedIn, whatsappEnabled }: Props) {
  const [state, action] = useActionState(placeOrderAction, undefined);
  const { items, lines, subtotal, loading, failed, hasUnavailable } = useCartPricing();
  const [zoneId, setZoneId] = useState(state?.values?.deliveryZoneId ?? "");

  const [couponInput, setCouponInput] = useState(state?.values?.couponCode ?? "");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [checking, setChecking] = useState(false);

  async function applyCoupon() {
    if (couponInput.trim() === "" || checking) return;
    setChecking(true);
    setCouponMessage(null);
    try {
      const result = await checkCouponAction(items, couponInput);
      if (result.ok) {
        setCoupon({ code: result.code, discount: result.discount });
        setCouponMessage({ ok: true, text: `Code ${result.code} appliqué : -${formatFCFA(result.discount)}.` });
      } else {
        setCoupon(null);
        setCouponMessage({ ok: false, text: result.message });
      }
    } catch {
      setCouponMessage({ ok: false, text: "Vérification impossible. Réessayez." });
    } finally {
      setChecking(false);
    }
  }

  const fe = state?.fieldErrors;
  const v = state?.values ?? {
    customerName: defaults.name,
    customerPhone: defaults.phone,
    customerEmail: defaults.email,
    neighborhood: defaults.neighborhood,
    details: defaults.details,
    notes: "",
  };

  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const afterDiscount = subtotal - discount;
  const zone = zones.find((z) => z.id === zoneId);
  const fee = zone ? (zone.freeAbove !== null && afterDiscount >= zone.freeAbove ? 0 : zone.fee) : null;

  if (items.length === 0) {
    return (
      <p className="rounded-2xl bg-soft p-8 text-center text-sm">
        Votre panier est vide.{" "}
        <Link href="/boutique" className="font-bold text-brand hover:underline">Voir la boutique</Link>
      </p>
    );
  }

  const blocked = loading || failed || hasUnavailable || lines.length === 0;

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <input type="hidden" name="cart" value={JSON.stringify(items)} />
      <input type="hidden" name="couponCode" value={coupon?.code ?? ""} />

      <div className="space-y-5 rounded-3xl border border-line bg-white p-6 sm:p-8">
        <FormMessage error={state?.error} />
        {!loggedIn && (
          <p className="rounded-xl bg-soft px-4 py-3 text-sm text-muted">
            Pas besoin de compte pour commander.{" "}
            <Link href="/connexion?callbackUrl=%2Fcommande" className="font-semibold text-brand hover:underline">
              J&apos;ai un compte
            </Link>
          </p>
        )}
        <h2 className="text-lg font-bold text-navy">Vos coordonnées</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="customerName" label="Nom complet" autoComplete="name" defaultValue={v.customerName} errors={fe?.customerName} required />
          <TextField name="customerPhone" label="Téléphone" type="tel" autoComplete="tel" placeholder="+223 70 00 00 00" defaultValue={v.customerPhone} errors={fe?.customerPhone} required />
        </div>
        <TextField name="customerEmail" label="E-mail (facultatif)" type="email" autoComplete="email" defaultValue={v.customerEmail} errors={fe?.customerEmail} />

        <h2 className="pt-2 text-lg font-bold text-navy">Livraison</h2>
        <div>
          <label htmlFor="deliveryZoneId" className="mb-1.5 block text-sm font-semibold text-navy">Zone de livraison</label>
          <select id="deliveryZoneId" name="deliveryZoneId" value={zoneId} onChange={(e) => setZoneId(e.target.value)} className={inputClass} required>
            <option value="" disabled>Choisir…</option>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} ({formatFCFA(z.fee)}){z.estimatedDays ? `, ${z.estimatedDays}` : ""}
              </option>
            ))}
          </select>
          {fe?.deliveryZoneId?.map((m) => <p key={m} className="mt-1 text-xs text-red-600">{m}</p>)}
        </div>
        <TextField name="neighborhood" label="Quartier (facultatif)" defaultValue={v.neighborhood} errors={fe?.neighborhood} />
        <TextField name="details" label="Adresse et point de repère" placeholder="Rue, porte, repère. Hors Bamako : indiquez votre ville." defaultValue={v.details} errors={fe?.details} required />
        <div>
          <label htmlFor="notes" className="mb-1.5 block text-sm font-semibold text-navy">Note pour la livraison (facultatif)</label>
          <textarea id="notes" name="notes" rows={3} defaultValue={v.notes} className={inputClass} />
          {fe?.notes?.map((m) => <p key={m} className="mt-1 text-xs text-red-600">{m}</p>)}
        </div>
      </div>

      <aside className="h-fit space-y-4 rounded-3xl border border-line bg-soft p-6">
        <h2 className="text-lg font-bold text-navy">Votre commande</h2>
        {loading ? (
          <p className="text-sm text-muted">Chargement…</p>
        ) : failed ? (
          <p role="alert" className="text-sm text-red-600">Impossible de charger votre panier. Rechargez la page.</p>
        ) : (
          <ul className="space-y-2 text-sm">
            {lines.map((l) => (
              <li key={l.productId} className="flex justify-between gap-3">
                <span>{l.quantity} × {l.name}</span>
                <span className="shrink-0 font-semibold">{formatFCFA(l.unitPrice * l.quantity)}</span>
              </li>
            ))}
          </ul>
        )}

        <div>
          <label htmlFor="coupon-input" className="mb-1.5 block text-sm font-semibold text-navy">Code promo (facultatif)</label>
          <div className="flex gap-2">
            <input
              id="coupon-input"
              value={couponInput}
              onChange={(e) => {
                setCouponInput(e.target.value);
                setCoupon(null);
                setCouponMessage(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void applyCoupon();
                }
              }}
              autoCapitalize="characters"
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => void applyCoupon()}
              disabled={checking || couponInput.trim() === ""}
              className="shrink-0 rounded-xl border border-brand px-4 text-sm font-bold text-brand hover:bg-white disabled:opacity-50"
            >
              {checking ? "…" : "Appliquer"}
            </button>
          </div>
          {couponMessage && (
            <p className={`mt-1 text-xs ${couponMessage.ok ? "text-emerald-600" : "text-red-600"}`}>{couponMessage.text}</p>
          )}
        </div>

        <div className="space-y-1 border-t border-line pt-3 text-sm">
          <p className="flex justify-between"><span className="text-muted">Sous-total</span><span>{formatFCFA(subtotal)}</span></p>
          {discount > 0 && (
            <p className="flex justify-between text-emerald-600"><span>Réduction</span><span>-{formatFCFA(discount)}</span></p>
          )}
          <p className="flex justify-between">
            <span className="text-muted">Livraison</span>
            <span>{fee === null ? "Choisissez une zone" : fee === 0 ? "Offerte" : formatFCFA(fee)}</span>
          </p>
          <p className="flex justify-between pt-2 text-base font-extrabold text-navy">
            <span>Total à payer</span>
            <span>{formatFCFA(afterDiscount + (fee ?? 0))}</span>
          </p>
        </div>
        <p className="text-xs text-muted">Paiement en espèces à la livraison. Le montant final est recalculé par le serveur.</p>
        {hasUnavailable && <p className="text-sm text-red-600">Un produit est en rupture. <Link href="/panier" className="font-bold underline">Modifier le panier</Link></p>}
        <div className={blocked ? "pointer-events-none opacity-50" : ""}>
          <SubmitButton>Confirmer la commande</SubmitButton>
          {whatsappEnabled && (
            <>
              <p className="my-3 flex items-center gap-3 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">ou</p>
              <WhatsAppSubmit />
              <p className="mt-2 text-center text-xs text-muted">
                Votre commande est enregistrée, puis vous envoyez le message déjà préparé sur WhatsApp.
              </p>
            </>
          )}
        </div>
      </aside>
    </form>
  );
}