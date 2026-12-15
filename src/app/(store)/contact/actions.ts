"use server";

import { after } from "next/server";
import { countRecent, logEvent } from "@/lib/audit";
import { clientIp } from "@/lib/request";
import { notifyContactMessage } from "@/services/telegram-notify.service";
import type { FormState } from "@/types/form";
import { contactSchema } from "@/validators/contact.schema";

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

const SUCCESS = "Merci, votre message a bien été envoyé. Nous vous répondons rapidement.";

export async function contactAction(_prev: FormState, formData: FormData): Promise<FormState> {
  if (text(formData, "website") !== "") return { success: SUCCESS };

  const values = { name: text(formData, "name"), phone: text(formData, "phone"), email: text(formData, "email"), message: text(formData, "message") };
  const parsed = contactSchema.safeParse({ ...values, email: values.email.trim() === "" ? null : values.email });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, values };

  const ip = await clientIp();
  if ((await countRecent("contact_message", ip, 60 * 60 * 1000)) >= 5) {
    return { error: "Trop de messages envoyés. Réessayez dans une heure.", values };
  }
  await logEvent({ action: "contact_message", entity: "ip", entityId: ip, metadata: parsed.data });

  const data = parsed.data;
  after(() => notifyContactMessage(data));
  return { success: SUCCESS };
}
