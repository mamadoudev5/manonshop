import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { PageShell } from "@/components/layout/page-shell";
import { SITE_INFO } from "@/lib/site-info";

export const metadata: Metadata = { title: "Contact", description: "Contactez l'équipe ManonShop." };

export default function ContactPage() {
  const lines = [
    SITE_INFO.phone && { label: "Téléphone", value: SITE_INFO.phone, href: `tel:${SITE_INFO.phone.replace(/\s/g, "")}` },
    SITE_INFO.whatsapp && { label: "WhatsApp", value: `+${SITE_INFO.whatsapp}`, href: `https://wa.me/${SITE_INFO.whatsapp}` },
    SITE_INFO.email && { label: "E-mail", value: SITE_INFO.email, href: `mailto:${SITE_INFO.email}` },
    SITE_INFO.address && { label: "Adresse", value: SITE_INFO.address },
    SITE_INFO.hours && { label: "Horaires", value: SITE_INFO.hours },
  ].filter((l): l is { label: string; value: string; href?: string } => Boolean(l));

  return (
    <PageShell title="Contact" intro="Une question sur un produit ou une commande ? Écrivez-nous.">
      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ContactForm />
        </div>
        {lines.length > 0 && (
          <dl className="space-y-4 text-sm lg:col-span-2">
            {lines.map((l) => (
              <div key={l.label}>
                <dt className="font-bold text-navy">{l.label}</dt>
                <dd className="text-muted">
                  {l.href ? (
                    <a href={l.href} className="font-semibold text-brand hover:underline">{l.value}</a>
                  ) : l.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </PageShell>
  );
}
