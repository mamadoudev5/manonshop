import { del, put } from "@vercel/blob";

const MAX_BYTES = 2 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/** Reconnaît le vrai type d'une image d'après ses premiers octets (le nom ou le type déclaré peuvent mentir). */
export function sniffImageType(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (
    b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
    b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export type UploadResult = { ok: true; url: string } | { ok: false; error: string };

export async function uploadProductImage(file: File): Promise<UploadResult> {
  if (file.size > MAX_BYTES) return { ok: false, error: `${file.name} : image trop lourde (2 Mo maximum).` };

  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const type = sniffImageType(head);
  const extension = type ? EXTENSIONS[type] : undefined;
  if (!type || !extension) return { ok: false, error: `${file.name} : format non accepté (JPG, PNG ou WebP).` };

  try {
    const blob = await put(`products/${crypto.randomUUID()}.${extension}`, file, {
      access: "public",
      contentType: type,
    });
    return { ok: true, url: blob.url };
  } catch (error) {
    console.error("Échec d'envoi vers Vercel Blob", error);
    return { ok: false, error: `${file.name} : l'envoi a échoué.` };
  }
}

/** Supprime des images du stockage. Ignore tout ce qui n'est pas hébergé chez nous. */
export async function deleteBlobs(urls: string[]): Promise<void> {
  const own = urls.filter((u) => {
    try {
      return new URL(u).hostname.endsWith(".public.blob.vercel-storage.com");
    } catch {
      return false;
    }
  });
  if (own.length === 0 || !isBlobConfigured()) return;
  try {
    await del(own);
  } catch (error) {
    console.error("Échec de suppression d'images", error);
  }
}