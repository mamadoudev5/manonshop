import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PasswordForm, ProfileForm } from "@/components/account/forms";
import { requireUser } from "@/lib/session";
import { getProfile } from "@/services/user.service";

export const metadata: Metadata = { title: "Mon profil" };

export default async function ProfilePage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  if (!profile) redirect("/connexion");

  return (
    <div className="max-w-xl space-y-10">
      <section>
        <h2 className="mb-4 text-lg font-bold text-navy">Informations personnelles</h2>
        <ProfileForm name={profile.name ?? ""} email={profile.email} phone={profile.phone ?? ""} />
      </section>
      {profile.passwordHash && (
        <section>
          <h2 className="mb-4 text-lg font-bold text-navy">Mot de passe</h2>
          <PasswordForm />
        </section>
      )}
    </div>
  );
}