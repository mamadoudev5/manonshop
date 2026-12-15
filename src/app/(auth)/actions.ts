"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/auth";
import { countRecent, logEvent } from "@/lib/audit";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { clientIp } from "@/lib/request";
import { safeRedirect } from "@/lib/safe-redirect";
import {
  createPasswordResetToken,
  registerUser,
  resetPasswordWithToken,
} from "@/services/user.service";
import type { FormState } from "@/types/form";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/validators/user.schema";

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: text(formData, "email"), password: text(formData, "password") });
  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: { email: text(formData, "email") },
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: safeRedirect(text(formData, "callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: "E-mail ou mot de passe incorrect, ou trop de tentatives. Réessayez dans quelques minutes.",
        values: { email: parsed.data.email },
      };
    }
    throw error; // la redirection de succès passe par ici : elle doit continuer
  }
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = {
    name: text(formData, "name"),
    email: text(formData, "email"),
    password: text(formData, "password"),
    confirmPassword: text(formData, "confirmPassword"),
  };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: { name: raw.name, email: raw.email },
    };
  }

  // Anti-spam : 5 créations de compte par heure et par adresse IP.
  const ip = await clientIp();
  if ((await countRecent("register_attempt", ip, 60 * 60 * 1000)) >= 5) {
    return {
      error: "Trop de créations de compte depuis votre connexion. Réessayez dans une heure.",
      values: { name: raw.name, email: raw.email },
    };
  }
  await logEvent({ action: "register_attempt", entity: "ip", entityId: ip });

  const result = await registerUser(parsed.data);
  if (!result.ok) {
    return {
      error: "Un compte existe déjà avec cette adresse e-mail.",
      values: { name: raw.name, email: raw.email },
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/compte",
    });
  } catch (error) {
    if (error instanceof AuthError) redirect("/connexion");
    throw error;
  }
}

export async function forgotPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = forgotPasswordSchema.safeParse({ email: text(formData, "email") });
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors, values: { email: text(formData, "email") } };
  }

  if (!isEmailConfigured()) {
    return {
      error: "La réinitialisation par e-mail n'est pas encore activée. Contactez-nous pour récupérer votre compte.",
      values: { email: parsed.data.email },
    };
  }

  const message =
    "Si un compte existe avec cette adresse, un e-mail avec un lien de réinitialisation vient d'être envoyé.";

  // 3 demandes par heure et par adresse.
  const recent = await countRecent("password_reset_requested", parsed.data.email, 60 * 60 * 1000);
  if (recent >= 3) return { success: message };
  await logEvent({ action: "password_reset_requested", entity: "email", entityId: parsed.data.email });

  const token = await createPasswordResetToken(parsed.data.email);
  if (token) {
    const base = process.env.SITE_URL ?? "https://manonshop.com";
    await sendEmail({
      to: parsed.data.email,
      subject: "Réinitialisation de votre mot de passe ManonShop",
      text: `Bonjour,\n\nPour choisir un nouveau mot de passe, ouvrez ce lien (valable 1 heure) :\n${base}/mot-de-passe-oublie/${token}\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.\n\nManonShop`,
    });
  }
  // Même réponse que le compte existe ou non.
  return { success: message };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse({
    token: text(formData, "token"),
    password: text(formData, "password"),
    confirmPassword: text(formData, "confirmPassword"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const ok = await resetPasswordWithToken(parsed.data.token, parsed.data.password);
  if (!ok) return { error: "Ce lien est invalide ou a expiré. Faites une nouvelle demande." };

  redirect("/connexion?reset=1");
}

export async function googleSignInAction(formData: FormData) {
  await signIn("google", { redirectTo: safeRedirect(text(formData, "callbackUrl")) });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}