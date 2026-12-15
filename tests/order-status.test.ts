import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import { ALLOWED_TRANSITIONS, canTransition } from "@/services/order-status.service";

describe("cycle de vie d'une commande", () => {
  it("suit l'ordre normal", () => {
    expect(canTransition("PENDING", "CONFIRMED")).toBe(true);
    expect(canTransition("CONFIRMED", "PREPARING")).toBe(true);
    expect(canTransition("PREPARING", "SHIPPED")).toBe(true);
    expect(canTransition("SHIPPED", "DELIVERED")).toBe(true);
  });

  it("interdit de sauter une étape", () => {
    expect(canTransition("PENDING", "SHIPPED")).toBe(false);
    expect(canTransition("PENDING", "DELIVERED")).toBe(false);
    expect(canTransition("CONFIRMED", "DELIVERED")).toBe(false);
  });

  it("interdit de revenir en arrière", () => {
    expect(canTransition("SHIPPED", "PREPARING")).toBe(false);
    expect(canTransition("CONFIRMED", "PENDING")).toBe(false);
  });

  it("n'autorise plus rien après livrée ou annulée", () => {
    expect(ALLOWED_TRANSITIONS.DELIVERED).toEqual([]);
    expect(ALLOWED_TRANSITIONS.CANCELLED).toEqual([]);
  });

  it("autorise l'annulation avant la livraison seulement", () => {
    for (const from of ["PENDING", "CONFIRMED", "PREPARING", "SHIPPED"] as const) {
      expect(canTransition(from, "CANCELLED")).toBe(true);
    }
    expect(canTransition("DELIVERED", "CANCELLED")).toBe(false);
  });
});