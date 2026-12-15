import { describe, expect, it } from "vitest";
import { sniffImageType } from "@/lib/blob";
import { safeRedirect } from "@/lib/safe-redirect";
import { escapeHtml } from "@/lib/telegram";
import { formatFCFA, slugify } from "@/lib/utils";

describe("safeRedirect", () => {
  it("garde les chemins internes", () => {
    expect(safeRedirect("/compte/commandes")).toBe("/compte/commandes");
  });
  it("bloque les adresses externes", () => {
    expect(safeRedirect("https://pirate.com")).toBe("/compte");
    expect(safeRedirect("//pirate.com")).toBe("/compte");
    expect(safeRedirect("/\\pirate.com")).toBe("/compte");
    expect(safeRedirect("javascript:alert(1)")).toBe("/compte");
    expect(safeRedirect(undefined)).toBe("/compte");
  });
});

describe("escapeHtml (Telegram)", () => {
  it("neutralise le HTML saisi par un client", () => {
    expect(escapeHtml(`<b>Awa</b> & "Co"`)).toBe(`&lt;b&gt;Awa&lt;/b&gt; &amp; "Co"`);
  });
});

describe("formatFCFA", () => {
  it("sépare les milliers", () => {
    expect(formatFCFA(12500).replace(/\s/g, " ")).toBe("12 500 FCFA");
    expect(formatFCFA(0).replace(/\s/g, " ")).toBe("0 FCFA");
  });
});

describe("slugify", () => {
  it("retire les accents et les espaces", () => {
    expect(slugify("Écouteurs Bluetooth")).toBe("ecouteurs-bluetooth");
  });
});

describe("sniffImageType", () => {
  const pad = (bytes: number[]) => Uint8Array.from([...bytes, ...new Array(12 - bytes.length).fill(0)]);
  it("reconnaît JPG, PNG et WebP d'après les octets", () => {
    expect(sniffImageType(pad([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(sniffImageType(pad([0x89, 0x50, 0x4e, 0x47]))).toBe("image/png");
    expect(sniffImageType(Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe("image/webp");
  });
  it("refuse un faux fichier image (script, HTML, SVG)", () => {
    expect(sniffImageType(new TextEncoder().encode("<script>alert(1)</script>").slice(0, 12))).toBeNull();
    expect(sniffImageType(new TextEncoder().encode("<svg xmlns=...").slice(0, 12))).toBeNull();
  });
});