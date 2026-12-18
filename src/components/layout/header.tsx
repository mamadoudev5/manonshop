import Link from "next/link";
import { Container } from "@/components/ui/container";
import { CartBadge } from "@/components/cart/cart-badge";
import { HeaderSearch } from "@/components/layout/header-search";
import { HeartIcon, MenuIcon, UserIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";
import { listCategories } from "@/services/category.service";

const iconLink =
  "flex h-11 w-11 items-center justify-center rounded-full text-navy transition-colors hover:bg-soft hover:text-brand";

export async function Header() {
  const categories = await listCategories();
  return (
    <header className="border-b border-line bg-white">
      <Container className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
        <Logo />

        <HeaderSearch />

        <nav aria-label="Compte et panier" className="ml-auto flex items-center gap-1 md:ml-0">
          <Link href="/compte" aria-label="Mon compte" className={iconLink}>
            <UserIcon />
          </Link>
          <Link href="/favoris" aria-label="Mes favoris" className={iconLink}>
            <HeartIcon />
          </Link>
         <CartBadge className={iconLink} />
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