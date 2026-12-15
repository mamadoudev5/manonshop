import { describe, expect, it } from "vitest";
import { contactSchema } from "@/validators/contact.schema";

const valid = { name: "Awa Traoré", phone: "+223 70 00 00 00", email: null, message: "Bonjour, ma commande est-elle partie ?" };

describe("formulaire de contact", () => {
  it("accepte un message valide, avec ou sans e-mail", () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
    expect(contactSchema.safeParse({ ...valid, email: "awa@example.com" }).success).toBe(true);
  });
  it("refuse un message trop court ou trop long", () => {
    expect(contactSchema.safeParse({ ...valid, message: "Salut" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "a".repeat(1001) }).success).toBe(false);
  });
  it("refuse un téléphone ou un e-mail invalide", () => {
    expect(contactSchema.safeParse({ ...valid, phone: "abc" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, email: "pas-un-email" }).success).toBe(false);
  });
});
