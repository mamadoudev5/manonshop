import { toggleFavoriteAction } from "@/app/(store)/favoris/actions";

export function FavoriteButton({ productId, slug, isFavorite }: { productId: string; slug: string; isFavorite: boolean }) {
  return (
    <form action={toggleFavoriteAction}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="slug" value={slug} />
      <button
        type="submit"
        aria-pressed={isFavorite}
        aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors ${
          isFavorite ? "border-accent bg-accent/10 text-accent" : "border-line text-navy hover:border-brand hover:text-brand"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21C12 21 3 14.5 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14.5 12 21 12 21z" />
        </svg>
      </button>
    </form>
  );
}