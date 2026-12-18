import type { ReviewStatus } from "@prisma/client";
import type { Metadata } from "next";
import Link from "next/link";
import { Stars } from "@/components/products/stars";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { requireRole } from "@/lib/admin";
import {
  countReviewsByStatus,
  listReviewsAdmin,
} from "@/services/review.service";
import { moderateReviewAction } from "./actions";

export const metadata: Metadata = { title: "Avis" };
export const dynamic = "force-dynamic";

const TABS: { status: ReviewStatus; label: string }[] = [
  { status: "PENDING", label: "À valider" },
  { status: "APPROVED", label: "Publiés" },
  { status: "REJECTED", label: "Refusés" },
];

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ statut?: string; page?: string }>;
}) {
  await requireRole("STAFF");
  const { statut, page } = await searchParams;
  const status =
    TABS.find((t) => t.status === statut)?.status ?? "PENDING";
  const current = Math.max(1, Number(page) || 1);
  const [{ reviews, pages }, counts] = await Promise.all([
    listReviewsAdmin(status, current),
    countReviewsByStatus(),
  ]);

  const btn = "rounded-lg border px-3 py-1.5 text-xs font-semibold";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-navy">Avis clients</h1>
      <nav className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.status}
            href={`/admin/avis?statut=${t.status}`}
            className={`rounded-full px-4 py-2 text-sm font-semibold ${
              t.status === status
                ? "bg-brand text-white"
                : "bg-white text-navy hover:text-brand"
            }`}
          >
            {t.label} ({counts[t.status]})
          </Link>
        ))}
      </nav>

      <div className="space-y-3">
        {reviews.length === 0 && (
          <p className="text-sm text-muted">Aucun avis dans cette liste.</p>
        )}
        {reviews.map((r) => (
          <article
            key={r.id}
            className="rounded-2xl border border-line bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-2">
                <Stars value={r.rating} />
                <Link
                  href={`/produit/${r.product.slug}`}
                  className="text-sm font-bold text-brand hover:underline"
                >
                  {r.product.name}
                </Link>
              </p>
              <p className="text-xs text-muted">
                {r.user.name ?? "—"} · {r.user.email} ·{" "}
                {r.createdAt.toLocaleDateString("fr-FR", {
                  timeZone: "UTC",
                })}
              </p>
            </div>
            {r.comment ? (
              <p className="mt-3 whitespace-pre-line text-sm text-navy/90">
                {r.comment}
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted">(sans commentaire)</p>
            )}
            <form
              action={moderateReviewAction}
              className="mt-4 flex flex-wrap gap-2"
            >
              <input type="hidden" name="id" value={r.id} />
              <input type="hidden" name="back" value={status} />
              {status !== "APPROVED" && (
                <button
                  name="to"
                  value="APPROVED"
                  className={`${btn} border-emerald-300 text-emerald-700 hover:bg-emerald-50`}
                >
                  Publier
                </button>
              )}
              {status !== "REJECTED" && (
                <button
                  name="to"
                  value="REJECTED"
                  className={`${btn} border-line text-navy hover:border-brand`}
                >
                  Refuser
                </button>
              )}
              <ConfirmButton
                message="Supprimer définitivement cet avis ?"
                name="to"
                value="DELETE"
                className={`${btn} border-red-200 text-red-600 hover:bg-red-50`}
              >
                Supprimer
              </ConfirmButton>
            </form>
          </article>
        ))}
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 text-sm font-semibold">
          {current > 1 && (
            <Link
              href={`/admin/avis?statut=${status}&page=${current - 1}`}
              className="text-brand hover:underline"
            >
              ← Précédent
            </Link>
          )}
          <span className="text-muted">
            Page {current} / {pages}
          </span>
          {current < pages && (
            <Link
              href={`/admin/avis?statut=${status}&page=${current + 1}`}
              className="text-brand hover:underline"
            >
              Suivant →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
