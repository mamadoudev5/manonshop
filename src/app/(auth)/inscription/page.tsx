import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GoogleButton, RegisterForm } from "@/components/account/forms";
import { auth } from "@/lib/auth";

export const metadata: Metadata = { title: "Créer un compte" };

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) redirect("/compte");

  return (
    <>
      <h1 className="text-2xl font-extrabold text-navy">Créer un compte</h1>
      <p className="mt-1 text-sm text-muted">Suivez vos commandes et commandez plus vite.</p>

      <div className="mt-6 space-y-5">
        <GoogleButton />
        <div className="flex items-center gap-3 text-xs text-muted">
          <span className="h-px flex-1 bg-line" /> ou <span className="h-px flex-1 bg-line" />
        </div>
        <RegisterForm />
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="font-semibold text-brand hover:underline">
          Se connecter
        </Link>
      </p>
    </>
  );
}