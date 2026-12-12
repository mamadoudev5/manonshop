import Link from "next/link";
import { Container } from "@/components/ui/container";
import { BagIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/icons";
import { categories } from "@/lib/demo-data";

const iconLink =
  "flex h-11 w-11 items-center justify-center rounded-full text-navy transition-colors hover:bg-soft hover:text-brand";

export function Header() {
  return (
    <header className="border-b border-line bg-white">
      <Container className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
        <Link href="/" className="flex flex-col leading-none">
          <span className="text-2xl font-extrabold tracking-tight text-brand">
            Manon<span className="text-navy">Shop</span>
          </span>
          <span className="mt-1 text-[11px] text-muted">Gadgets et électronique</span>
        </Link>

        <form
          action="/boutique"
          role="search"
          className="order-last flex h-12 w-full items-center rounded-full border border-line bg-soft pl-5 pr-1.5 md:order-none md:mx-auto md:w-auto md:flex-1 md:max-w-xl"
        >
          <label htmlFor="header-search" className="sr-only">
            Rechercher un produit
          </label>
          <input
            id="header-search"
            name="q"
            type="search"
            placeholder="Rechercher un gadget, un accessoire..."
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          />
          <button
            type="submit"
            aria-label="Lancer la recherche"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-white transition-colors hover:bg-brand-dark"
          >
            <SearchIcon className="h-4 w-4" />
          </button>
        </form>

        <nav aria-label="Compte et panier" className="ml-auto flex items-center gap-1 md:ml-0">
          <Link href="/compte" aria-label="Mon compte" className={iconLink}>
            <UserIcon />
          </Link>
          <Link href="/favoris" aria-label="Mes favoris" className={iconLink}>
            <HeartIcon />
          </Link>
          <Link href="/panier" aria-label="Mon panier" className={iconLink}>
            <BagIcon />
          </Link>
        </nav>
      </Container>

      <div className="border-t border-line">
        <Container>
          <nav aria-label="Catégories" className="hidden gap-8 text-sm font-semibold md:flex">
            <Link href="/boutique" className="border-b-[3px] border-transparent py-4 hover:text-brand">
              Tout
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/boutique?categorie=${c.slug}`}
                className="border-b-[3px] border-transparent py-4 hover:text-brand"
              >
                {c.name}
              </Link>
            ))}
            <Link href="/boutique?promo=1" className="border-b-[3px] border-transparent py-4 text-accent hover:text-brand">
              Promos
            </Link>
          </nav>

          <details className="md:hidden">
            <summary className="flex cursor-pointer list-none items-center gap-2 py-3 text-sm font-semibold">
              <MenuIcon className="h-5 w-5" /> Catégories
            </summary>
            <nav aria-label="Catégories" className="flex flex-col pb-3 text-sm font-medium">
              <Link href="/boutique" className="py-2.5">Tout</Link>
              {categories.map((c) => (
                <Link key={c.slug} href={`/boutique?categorie=${c.slug}`} className="py-2.5">
                  {c.name}
                </Link>
              ))}
              <Link href="/boutique?promo=1" className="py-2.5 text-accent">Promos</Link>
            </nav>
          </details>
        </Container>
      </div>
    </header>
  );
}