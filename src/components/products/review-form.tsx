"use client";

import { useActionState, useState } from "react";
import { submitReviewAction } from "@/app/(store)/avis/actions";
import { FormMessage, inputClass, SubmitButton } from "@/components/ui/form";

export function ReviewForm({
  productId,
  slug,
}: {
  productId: string;
  slug: string;
}) {
  const [state, action] = useActionState(submitReviewAction, undefined);
  const [rating, setRating] = useState(Number(state?.values?.rating) || 0);

  if (state?.success) return <FormMessage success={state.success} />;

  return (
    <form
      action={action}
      className="space-y-4 rounded-2xl border border-line bg-white p-5"
    >
      <h3 className="font-bold text-navy">Donnez votre avis</h3>
      <FormMessage error={state?.error} />
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="rating" value={rating || ""} />
      <div>
        <div role="radiogroup" aria-label="Note" className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} etoile${n > 1 ? "s" : ""}`}
              onClick={() => setRating(n)}
              className={`text-3xl leading-none transition ${
                n <= rating
                  ? "text-amber-500"
                  : "text-line hover:text-amber-300"
              }`}
            >
              ★
            </button>
          ))}
        </div>
        {state?.fieldErrors?.rating?.map((m) => (
          <p key={m} className="mt-1 text-xs text-red-600">
            {m}
          </p>
        ))}
      </div>
      <div>
        <label
          htmlFor="review-comment"
          className="mb-1.5 block text-sm font-semibold text-navy"
        >
          Commentaire (facultatif)
        </label>
        <textarea
          id="review-comment"
          name="comment"
          rows={4}
          maxLength={600}
          defaultValue={state?.values?.comment}
          className={inputClass}
        />
        {state?.fieldErrors?.comment?.map((m) => (
          <p key={m} className="mt-1 text-xs text-red-600">
            {m}
          </p>
        ))}
      </div>
      <SubmitButton>Envoyer mon avis</SubmitButton>
    </form>
  );
}
