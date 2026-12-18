import { beforeEach, describe, expect, it, vi } from "vitest";

const findMany = vi.fn();
vi.mock("@/lib/prisma", () => ({
  prisma: { product: { findMany: (...args: unknown[]) => findMany(...args) } },
}));

import { suggestProducts } from "@/services/search.service";

const row = (name: string) => ({
  slug: name.toLowerCase().replace(/\s/g, "-"),
  name,
  price: 1000,
  images: [],
});

beforeEach(() => findMany.mockReset());

describe("suggestions de recherche", () => {
  it("ne cherche pas en dessous de 2 caractères", async () => {
    expect(await suggestProducts("a")).toEqual([]);
    expect(await suggestProducts("   ")).toEqual([]);
    expect(findMany).not.toHaveBeenCalled();
  });

  it("place les noms qui commencent par la saisie en premier", async () => {
    findMany.mockResolvedValue([row("Casque Bluetooth"), row("Bluetooth Enceinte"), row("Adaptateur Bluetooth")]);
    const names = (await suggestProducts("blue")).map((suggestion) => suggestion.name);
    expect(names[0]).toBe("Bluetooth Enceinte");
    expect(names).toHaveLength(3);
  });

  it("limite le nombre de résultats", async () => {
    findMany.mockResolvedValue(Array.from({ length: 12 }, (_, index) => row(`Montre ${index}`)));
    expect(await suggestProducts("montre")).toHaveLength(6);
  });

  it("ne cherche que dans les produits actifs et coupe les saisies trop longues", async () => {
    findMany.mockResolvedValue([]);
    await suggestProducts("x".repeat(200));
    const args = findMany.mock.calls[0]?.[0] as {
      where: { isActive: boolean; name: { contains: string } };
    };
    expect(args.where.isActive).toBe(true);
    expect(args.where.name.contains).toHaveLength(60);
  });
});
