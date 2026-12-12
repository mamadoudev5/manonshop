import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** Renvoie l'utilisateur connecté, ou redirige vers la page de connexion. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) redirect("/connexion?callbackUrl=%2Fcompte");
  return session.user;
}