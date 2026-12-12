import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/account/forms";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="text-2xl font-extrabold text-navy">Mot de passe oublié</h1>
      <p className="mt-1 text-sm text-muted">
        Entrez votre adresse e-mail : nous vous enverrons un lien pour en choisir un nouveau.
      </p>
      <div className="mt-6">
        <ForgotForm />
      </div>
      <p className="mt-6 text-center text-sm">
        <Link href="/connexion" className="font-semibold text-brand hover:underline">
          Retour à la connexion
        </Link>
      </p>
    </>
  );
}