/** File type detection for uploads (no server-only imports, so it can be unit-tested). */

export const KINDS = {
  "image/jpeg": { ext: "jpg", max: 8 * 1024 * 1024 },
  "image/png": { ext: "png", max: 8 * 1024 * 1024 },
  "image/webp": { ext: "webp", max: 8 * 1024 * 1024 },
  "image/avif": { ext: "avif", max: 8 * 1024 * 1024 },
  "application/pdf": { ext: "pdf", max: 20 * 1024 * 1024 },
} as const;
export type UploadMime = keyof typeof KINDS;

/** Detects the real file type from its first bytes (the browser-provided type is not trusted). */
export function sniffMime(buf: Uint8Array): UploadMime | null {
  const at = (i: number, bytes: number[]) => bytes.every((b, j) => buf[i + j] === b);
  const ascii = (i: number, s: string) => at(i, [...s].map((c) => c.charCodeAt(0)));
  if (at(0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (at(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (ascii(0, "RIFF") && ascii(8, "WEBP")) return "image/webp";
  if (ascii(4, "ftyp") && (ascii(8, "avif") || ascii(8, "avis"))) return "image/avif";
  if (ascii(0, "%PDF-")) return "application/pdf";
  return null;
}

export function uploadLimits(mime: UploadMime) {
  return KINDS[mime];
}

