import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ prisma: {} }));

import { reviewerName } from "@/services/review.service";
import { reviewSchema } from "@/validators/review.schema";

describe("nom affiché sur un avis", () => {
  it("garde le prénom et l'initiale du nom", () => {
    expect(reviewerName("Awa Traoré")).toBe("Awa T.");
    expect(reviewerName("Awa Marie Traoré")).toBe("Awa T.");
  });
  it("gère un nom unique ou absent", () => {
    expect(reviewerName("Awa")).toBe("Awa");
    expect(reviewerName(null)).toBe("Client");
    expect(reviewerName("   ")).toBe("Client");
  });
});

describe("formulaire d'avis", () => {
  const base = { productId: "p1", rating: "5", comment: "Très bien" };
  it("accepte une note de 1 à 5 avec ou sans commentaire", () => {
    expect(reviewSchema.safeParse(base).success).toBe(true);
    const r = reviewSchema.safeParse({ ...base, comment: "   " });
    expect(r.success && r.data.comment).toBe(null);
  });
  it("refuse une note hors de 1 à 5", () => {
    for (const rating of ["0", "6", "", "abc", "4.5"]) {
      expect(reviewSchema.safeParse({ ...base, rating }).success).toBe(false);
    }
  });
  it("refuse un commentaire trop long", () => {
    expect(reviewSchema.safeParse({ ...base, comment: "a".repeat(601) }).success).toBe(false);
  });
});
