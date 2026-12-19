import { beforeEach, describe, expect, it, vi } from "vitest";

const info = vi.hoisted(() => ({ whatsapp: "22384639722" }));
vi.mock("@/lib/site-info", () => ({ SITE_INFO: info }));

import { orderWhatsAppMessage, whatsappLink, whatsappNumber } from "@/lib/whatsapp";

const order = {
  orderNumber: "MS-261218-ABCDE",
  customerName: "Awa Traoré",
  subtotal: 16500,
  discountTotal: 0,
  deliveryFee: 1500,
  total: 18000,
  shippingCity: "Bamako",
  shippingNeighborhood: "Badalabougou",
  shippingDetails: "Rue 12, près de la pharmacie",
  items: [
    { name: "Écouteurs Bluetooth", quantity: 1, lineTotal: 12500 },
    { name: "Câble USB-C", quantity: 2, lineTotal: 4000 },
  ],
};

beforeEach(() => {
  info.whatsapp = "22384639722";
});

describe("WhatsApp", () => {
  it("nettoie le numéro", () => {
    info.whatsapp = "+223 84 63 97 22";
    expect(whatsappNumber()).toBe("22384639722");
  });

  it("refuse un numéro vide ou invalide", () => {
    info.whatsapp = "";
    expect(whatsappNumber()).toBeNull();
    expect(whatsappLink("Bonjour")).toBeNull();
    info.whatsapp = "12";
    expect(whatsappNumber()).toBeNull();
  });

  it("encode le message dans le lien", () => {
    const link = whatsappLink("Bonjour & merci");
    expect(link).toBe("https://wa.me/22384639722?text=Bonjour%20%26%20merci");
  });

  it("construit le message de commande", () => {
    const text = orderWhatsAppMessage(order);
    expect(text).toContain("MS-261218-ABCDE");
    expect(text).toContain("• 2 × Câble USB-C");
    expect(text).toContain("Badalabougou");
    expect(text).not.toContain("Réduction");
  });

  it("affiche la réduction et la livraison offerte", () => {
    const text = orderWhatsAppMessage({ ...order, discountTotal: 1000, deliveryFee: 0 });
    expect(text).toContain("Réduction");
    expect(text).toContain("Livraison : offerte");
  });
});