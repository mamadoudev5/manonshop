"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  forgotPasswordAction,
  googleSignInAction,
  loginAction,
  registerAction,
  resetPasswordAction,
} from "@/app/(auth)/actions";
import {
  addAddressAction,
  changePasswordAction,
  updateProfileAction,
} from "@/app/compte/actions";
import { FormMessage, SubmitButton, TextField } from "@/components/ui/form";
import type { FormState } from "@/types/form";

type Action = (prev: FormState, formData: FormData) => Promise<FormState>;

function useForm(action: Action) {
  const [state, formAction] = useActionState(action, undefined);
  return { state, formAction, fe: state?.fieldErrors, v: state?.values };
}

export function GoogleButton({ callbackUrl }: { callbackUrl?: string }) {
  return (
    <form action={googleSignInAction}>
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
      <button
        type="submit"
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-line bg-white px-5 py-3 text-sm font-semibold text-navy transition hover:bg-soft"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
          <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
        </svg>
        Continuer avec Google
      </button>
    </form>
  );
}

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const { state, formAction, fe, v } = useForm(loginAction);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? ""} />
      <FormMessage error={state?.error} />
      <TextField name="email" label="Adresse e-mail" type="email" autoComplete="email" defaultValue={v?.email} errors={fe?.email} required />
      <TextField name="password" label="Mot de passe" type="password" autoComplete="current-password" errors={fe?.password} required />
      <div className="text-right text-sm">
        <Link href="/mot-de-passe-oublie" className="font-semibold text-brand hover:underline">
          Mot de passe oublié ?
        </Link>
      </div>
      <SubmitButton>Se connecter</SubmitButton>
    </form>
  );
}

export function RegisterForm() {
  const { state, formAction, fe, v } = useForm(registerAction);
  return (
    <form action={formAction} className="space-y-4">
      <FormMessage error={state?.error} />
      <TextField name="name" label="Nom complet" autoComplete="name" defaultValue={v?.name} errors={fe?.name} required />
      <TextField name="email" label="Adresse e-mail" type="email" autoComplete="email" defaultValue={v?.email} errors={fe?.email} required />
      <TextField name="password" label="Mot de passe" type="password" autoComplete="new-password" placeholder="8 caractères minimum, lettres et chiffres" errors={fe?.password} required />
      <TextField name="confirmPassword" label="Confirmer le mot de passe" type="password" autoComplete="new-password" errors={fe?.confirmPassword} required />
      <SubmitButton>Créer mon compte</SubmitButton>
    </form>
  );
}

export function ForgotForm() {
  const { state, formAction, fe, v } = useForm(forgotPasswordAction);
  return (
    <form action={formAction} className="space-y-4">
      <FormMessage error={state?.error} success={state?.success} />
      <TextField name="email" label="Adresse e-mail" type="email" autoComplete="email" defaultValue={v?.email} errors={fe?.email} required />
      <SubmitButton>Envoyer le lien</SubmitButton>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const { state, formAction, fe } = useForm(resetPasswordAction);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <FormMessage error={state?.error} />
      <TextField name="password" label="Nouveau mot de passe" type="password" autoComplete="new-password" errors={fe?.password ?? fe?.token} required />
      <TextField name="confirmPassword" label="Confirmer le mot de passe" type="password" autoComplete="new-password" errors={fe?.confirmPassword} required />
      <SubmitButton>Enregistrer le mot de passe</SubmitButton>
    </form>
  );
}

export function ProfileForm({ name, email, phone }: { name: string; email: string; phone: string }) {
  const { state, formAction, fe } = useForm(updateProfileAction);
  return (
    <form action={formAction} className="space-y-4">
      <FormMessage error={state?.error} success={state?.success} />
      <TextField name="name" label="Nom complet" defaultValue={name} errors={fe?.name} required />
      <div>
        <p className="mb-1.5 text-sm font-semibold text-navy">Adresse e-mail</p>
        <p className="rounded-xl bg-soft px-4 py-3 text-sm text-muted">{email}</p>
      </div>
      <TextField name="phone" label="Téléphone" type="tel" autoComplete="tel" placeholder="+223 70 00 00 00" defaultValue={phone} errors={fe?.phone} />
      <SubmitButton className="sm:w-auto">Enregistrer</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const { state, formAction, fe } = useForm(changePasswordAction);
  return (
    <form action={formAction} className="space-y-4">
      <FormMessage error={state?.error} success={state?.success} />
      <TextField name="currentPassword" label="Mot de passe actuel" type="password" autoComplete="current-password" errors={fe?.currentPassword} required />
      <TextField name="password" label="Nouveau mot de passe" type="password" autoComplete="new-password" errors={fe?.password} required />
      <TextField name="confirmPassword" label="Confirmer le nouveau mot de passe" type="password" autoComplete="new-password" errors={fe?.confirmPassword} required />
      <SubmitButton className="sm:w-auto">Changer le mot de passe</SubmitButton>
    </form>
  );
}

export function AddressForm() {
  const { state, formAction, fe, v } = useForm(addAddressAction);
  return (
    <form action={formAction} className="space-y-4">
      <FormMessage error={state?.error} success={state?.success} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="label" label="Nom de l'adresse" placeholder="Maison, Bureau…" defaultValue={v?.label} errors={fe?.label} required />
        <TextField name="fullName" label="Nom du destinataire" defaultValue={v?.fullName} errors={fe?.fullName} required />
        <TextField name="phone" label="Téléphone" type="tel" placeholder="+223 70 00 00 00" defaultValue={v?.phone} errors={fe?.phone} required />
        <TextField name="city" label="Ville" placeholder="Bamako" defaultValue={v?.city} errors={fe?.city} required />
      </div>
      <TextField name="neighborhood" label="Quartier (facultatif)" defaultValue={v?.neighborhood} errors={fe?.neighborhood} />
      <TextField name="details" label="Adresse et repère" placeholder="Rue, porte, point de repère" defaultValue={v?.details} errors={fe?.details} required />
      <SubmitButton className="sm:w-auto">Ajouter l&apos;adresse</SubmitButton>
    </form>
  );
}