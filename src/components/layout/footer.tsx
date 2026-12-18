import Link from "next/link";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
import { listCategories } from "@/services/category.service";

const link = "text-white/70 hover:text-white";

export async function Footer() {
  const categories = await listCategories();
  return (
    <footer className="mt-16 bg-navy text-white">
      <Container className="py-12">
        <div className="flex flex-wrap justify-between gap-10">
          <div className="max-w-xs">
            <Logo light />
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Gadgets et électronique au Mali. Paiement à la livraison.
            </p>
          </div>
          <nav aria-label="Boutique" className="flex flex-col gap-2.5 text-sm">
            <span className="font-bold">Boutique</span>
            <Link href="/boutique" className={link}>Tous les produits</Link>
            {categories.map((c) => (
              <Link key={c.slug} href={`/boutique?categorie=${c.slug}`} className={link}>
                {c.name}
              </Link>
            ))}
          </nav>
          <nav aria-label="Aide" className="flex flex-col gap-2.5 text-sm">
            <span className="font-bold">Aide</span>
            <Link href="/contact" className={link}>Contact</Link>
            <Link href="/faq" className={link}>Questions fréquentes</Link>
            <Link href="/a-propos" className={link}>À propos</Link>
            <Link href="/compte/commandes" className={link}>Suivre ma commande</Link>
          </nav>
          <nav aria-label="Informations légales" className="flex flex-col gap-2.5 text-sm">
            <span className="font-bold">Informations légales</span>
            <Link href="/mentions-legales" className={link}>Mentions légales</Link>
            <Link href="/conditions-generales-de-vente" className={link}>Conditions de vente</Link>
            <Link href="/confidentialite" className={link}>Confidentialité</Link>
          </nav>
        </div>
        <p className="mt-10 border-t border-white/15 pt-5 text-xs text-white/60">© ManonShop, manonshop.com</p>
      </Container>
    </footer>
  );
}