import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm uppercase tracking-widest text-clay">Erreur 404</p>
      <h1 className="mt-3 font-display text-4xl">Page introuvable</h1>
      <p className="mt-3 text-ink/70">La page que vous cherchez n&apos;existe pas ou a été déplacée.</p>
      <Link href="/" className="mt-8 rounded-full bg-ink px-6 py-3 text-sm text-paper transition hover:bg-clay">
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
