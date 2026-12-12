import Link from "next/link";
import { Container } from "@/components/ui/container";
import { categories } from "@/lib/demo-data";

export function Footer() {
  return (
    <footer className="mt-16 bg-navy text-white">
      <Container className="py-12">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="max-w-xs">
            <p className="text-2xl font-extrabold">ManonShop</p>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Gadgets et électronique au Mali. Paiement à la livraison.
            </p>
          </div>
          <nav aria-label="Boutique" className="flex flex-col gap-2.5 text-sm">
            <span className="font-bold">Boutique</span>
            <Link href="/boutique" className="text-white/70 hover:text-white">Tous les produits</Link>
            {categories.map((c) => (
              <Link key={c.slug} href={`/boutique?categorie=${c.slug}`} className="text-white/70 hover:text-white">
                {c.name}
              </Link>
            ))}
          </nav>
        </div>
        <p className="mt-10 border-t border-white/15 pt-5 text-xs text-white/60">© ManonShop, manonshop.com</p>
      </Container>
    </footer>
  );
}