import Link from "next/link";
import { ReviewForm } from "@/components/products/review-form";
import { Stars } from "@/components/products/stars";
import type { ReviewEligibility } from "@/services/review.service";

type Review = {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: Date;
  author: string;
};

export function ReviewsSection({
  productId,
  slug,
  reviews,
  average,
  count,
  eligibility,
}: {
  productId: string;
  slug: string;
  reviews: Review[];
  average: number;
  count: number;
  eligibility: ReviewEligibility;
}) {
  return (
    <section className="mt-16" id="avis">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-2xl font-extrabold tracking-tight text-navy">
          Avis clients
        </h2>
        {count > 0 && (
          <p className="flex items-center gap-2 text-sm">
            <Stars value={average} className="text-xl" />
            <span className="font-bold text-navy">
              {average.toFixed(1).replace(".", ",")}/5
            </span>
            <span className="text-muted">({count} avis)</span>
          </p>
        )}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {reviews.length === 0 && (
            <p className="text-sm text-muted">Aucun avis pour le moment.</p>
          )}
          {reviews.map((r) => (
            <article
              key={r.id}
              className="rounded-2xl border border-line bg-white p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2">
                  <Stars value={r.rating} />
                  <span className="text-sm font-bold text-navy">{r.author}</span>
                </p>
                <p className="text-xs text-muted">
                  Achat vérifié ·{" "}
                  {r.createdAt.toLocaleDateString("fr-FR", {
                    dateStyle: "long",
                    timeZone: "UTC",
                  })}
                </p>
              </div>
              {r.comment && (
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted">
                  {r.comment}
                </p>
              )}
            </article>
          ))}
        </div>

        <div>
          {eligibility === "can_review" && (
            <ReviewForm productId={productId} slug={slug} />
          )}
          {eligibility === "guest" && (
            <p className="rounded-2xl bg-soft p-5 text-sm text-muted">
              <Link
                href={`/connexion?callbackUrl=${encodeURIComponent(`/produit/${slug}`)}`}
                className="font-semibold text-brand underline"
              >
                Connectez-vous
              </Link>{" "}
              pour donner votre avis après réception de ce produit.
            </p>
          )}
          {eligibility === "not_purchased" && (
            <p className="rounded-2xl bg-soft p-5 text-sm text-muted">
              Seuls les clients ayant reçu ce produit peuvent donner leur avis.
            </p>
          )}
          {eligibility === "pending" && (
            <p className="rounded-2xl bg-soft p-5 text-sm text-muted">
              Merci, votre avis est en cours de vérification.
            </p>
          )}
          {eligibility === "approved" && (
            <p className="rounded-2xl bg-soft p-5 text-sm text-muted">
              Vous avez déjà donné votre avis sur ce produit. Merci !
            </p>
          )}
          {eligibility === "rejected" && (
            <p className="rounded-2xl bg-soft p-5 text-sm text-muted">
              Votre avis n&apos;a pas été retenu pour publication.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
