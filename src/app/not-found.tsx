import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-brand">Erreur 404</p>
      <h1 className="mt-3 text-4xl font-extrabold">Page introuvable</h1>
      <p className="mt-3 text-muted">La page que vous cherchez n&apos;existe pas ou a été déplacée.</p>
      <Link
        href="/"
        className="mt-8 rounded-lg bg-brand px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
      >
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}