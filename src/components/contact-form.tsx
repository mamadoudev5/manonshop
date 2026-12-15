"use client";

import { useActionState } from "react";
import { contactAction } from "@/app/(store)/contact/actions";
import { FormMessage, inputClass, SubmitButton, TextField } from "@/components/ui/form";

export function ContactForm() {
  const [state, action] = useActionState(contactAction, undefined);
  const fe = state?.fieldErrors;
  const v = state?.values;

  if (state?.success) return <FormMessage success={state.success} />;

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-line bg-white p-6">
      <FormMessage error={state?.error} />
      <TextField name="name" label="Votre nom" defaultValue={v?.name} errors={fe?.name} autoComplete="name" required />
      <TextField name="phone" label="Téléphone" type="tel" defaultValue={v?.phone} errors={fe?.phone} autoComplete="tel" placeholder="+223 70 00 00 00" required />
      <TextField name="email" label="E-mail (facultatif)" type="email" defaultValue={v?.email} errors={fe?.email} autoComplete="email" />
      <div>
        <label htmlFor="message" className="mb-1.5 block text-sm font-semibold text-navy">Votre message</label>
        <textarea id="message" name="message" rows={5} defaultValue={v?.message} required className={inputClass} />
        {fe?.message?.map((m) => (
          <p key={m} className="mt-1 text-xs text-red-600">{m}</p>
        ))}
      </div>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Ne pas remplir <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <SubmitButton>Envoyer</SubmitButton>
    </form>
  );
}
