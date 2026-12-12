"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import {
  changePassword,
  createAddress,
  deleteAddress,
  setDefaultAddress,
  updateProfile,
} from "@/services/user.service";
import type { FormState } from "@/types/form";
import { addressSchema, changePasswordSchema, profileSchema } from "@/validators/user.schema";

const text = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
};

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = profileSchema.safeParse({ name: text(formData, "name"), phone: text(formData, "phone") });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  await updateProfile(user.id, parsed.data);
  revalidatePath("/compte", "layout");
  return { success: "Profil mis à jour." };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse({
    currentPassword: text(formData, "currentPassword"),
    password: text(formData, "password"),
    confirmPassword: text(formData, "confirmPassword"),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const result = await changePassword(user.id, parsed.data.currentPassword, parsed.data.password);
  if (result === "WRONG_PASSWORD") return { fieldErrors: { currentPassword: ["Mot de passe actuel incorrect."] } };
  if (result === "NO_PASSWORD") return { error: "Ce compte n'a pas de mot de passe (connexion Google)." };
  return { success: "Mot de passe modifié." };
}

export async function addAddressAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const raw = {
    label: text(formData, "label"),
    fullName: text(formData, "fullName"),
    phone: text(formData, "phone"),
    city: text(formData, "city"),
    neighborhood: text(formData, "neighborhood") || undefined,
    details: text(formData, "details"),
  };
  const parsed = addressSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, v ?? ""])),
    };
  }

  const result = await createAddress(user.id, parsed.data);
  if (!result.ok) return { error: "Vous avez atteint la limite de 10 adresses." };
  revalidatePath("/compte/adresses");
  return { success: "Adresse ajoutée." };
}

export async function deleteAddressAction(formData: FormData) {
  const user = await requireUser();
  await deleteAddress(user.id, text(formData, "id"));
  revalidatePath("/compte/adresses");
}

export async function setDefaultAddressAction(formData: FormData) {
  const user = await requireUser();
  await setDefaultAddress(user.id, text(formData, "id"));
  revalidatePath("/compte/adresses");
}