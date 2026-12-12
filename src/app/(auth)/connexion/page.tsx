import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GoogleButton, LoginForm } from "@/components/account/forms";
import { auth } from "@/lib/auth";
import { safeRedirect } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Connexion" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string; reset?: string }>;
}) {
  const { callbackUrl, error, reset } = await searchParams;
  const target = safeRedirect(callbackUrl);

  const session = await auth();
  if (session?.user) redirect(target);

  return (
    <>
      <h1 className="text-2xl font-extrabold text-navy">Connexion</h1>
      <p className="mt-1 text-sm text-muted">Heureux de vous revoir.</p>

      {reset && (
        <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Mot de passe modifié. Vous pouvez vous connecter.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error === "OAuthAccountNotLinked"
            ? "Un compte existe déjà avec cette adresse e-mail. Connectez-vous avec votre mot de passe."
            : "La connexion a échoué. Réessayez."}
        </p>
      )}

      <div className="mt-6 space-y-5">
        <GoogleButton callbackUrl={target} />
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" /> ou <span className="h-px flex-1 bg-line" />
        </div>
        <LoginForm callbackUrl={target} />
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="font-semibold text-brand hover:underline">
          Créer un compte
        </Link>
      </p>
    </>
  );
}