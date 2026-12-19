import type { Metadata } from "next";
import crypto from "node:crypto";
import Link from "next/link";
import { CheckoutForm } from "@/components/cart/checkout-form";
import { Container } from "@/components/ui/container";
import { auth } from "@/lib/auth";
import { whatsappNumber } from "@/lib/whatsapp";
import { getCheckoutDefaults, listDeliveryZones } from "@/services/order.service";

export const metadata: Metadata = { title: "Commande", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const session = await auth();
  const userId = session?.user?.id;
  const [zones, defaults] = await Promise.all([
    listDeliveryZones(),
    userId ? getCheckoutDefaults(userId) : Promise.resolve({ name: "", phone: "", email: "", neighborhood: "", details: "" }),
  ]);

  return (
    <Container className="py-10">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Finaliser la commande</h1>
      {zones.length === 0 ? (
        <p className="rounded-2xl bg-soft p-8 text-sm text-muted">
          La livraison n&apos;est pas encore configurée : les commandes ouvriront bientôt.{" "}
          <Link href="/boutique" className="font-bold text-brand hover:underline">Retour à la boutique</Link>
        </p>
      ) : (
        <CheckoutForm
          zones={zones.map((z) => ({ id: z.id, name: z.name, fee: z.fee, freeAbove: z.freeAbove, estimatedDays: z.estimatedDays }))}
          idempotencyKey={crypto.randomUUID()}
          defaults={defaults}
          loggedIn={Boolean(userId)}
          whatsappEnabled={whatsappNumber() !== null}
        />
      )}
    </Container>
  );
}