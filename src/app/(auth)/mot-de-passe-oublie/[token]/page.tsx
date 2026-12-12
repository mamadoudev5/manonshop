import type { Metadata } from "next";
import { ResetForm } from "@/components/account/forms";

export const metadata: Metadata = { title: "Nouveau mot de passe", robots: { index: false } };

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <>
      <h1 className="text-2xl font-extrabold text-navy">Nouveau mot de passe</h1>
      <p className="mt-1 text-sm text-muted">Choisissez un mot de passe que vous n&apos;utilisez nulle part ailleurs.</p>
      <div className="mt-6">
        <ResetForm token={token} />
      </div>
    </>
  );
}