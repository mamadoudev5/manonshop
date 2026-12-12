"use client";

import { useRef, useState } from "react";

const MAX_SIDE = 1200;

/** Réduit une photo avant l'envoi (économise vos données mobiles). Renvoie l'original si impossible. */
async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const ratio = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * ratio);
    canvas.height = Math.round(bitmap.height * ratio);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function ImageInput() {
  const input = useRef<HTMLInputElement>(null);
  const [summary, setSummary] = useState("");

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? []);
    if (chosen.length === 0) {
      setSummary("");
      return;
    }
    setSummary("Préparation des photos…");
    const smaller = await Promise.all(chosen.map(shrink));
    const transfer = new DataTransfer();
    smaller.forEach((f) => transfer.items.add(f));
    if (input.current) input.current.files = transfer.files;
    const kb = Math.round(smaller.reduce((sum, f) => sum + f.size, 0) / 1024);
    setSummary(`${smaller.length} photo(s) prête(s), ${kb} Ko au total.`);
  }

  return (
    <div>
      <label htmlFor="images" className="mb-1.5 block text-sm font-semibold text-navy">
        Ajouter des photos
      </label>
      <input
        ref={input}
        id="images"
        name="images"
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        onChange={onChange}
        className="block w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-soft file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand"
      />
      <p className="mt-1 text-xs text-muted">
        JPG, PNG ou WebP, 6 photos maximum par produit. Les photos sont réduites automatiquement.
      </p>
      {summary && <p className="mt-1 text-xs font-semibold text-brand">{summary}</p>}
    </div>
  );
}