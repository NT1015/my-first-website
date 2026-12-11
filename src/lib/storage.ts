import "server-only";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

export const UPLOAD_DIR = path.join(process.cwd(), "uploads");

import { KINDS, type UploadMime } from "./storage-sniff";
export { sniffMime, uploadLimits, type UploadMime } from "./storage-sniff";

function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key, bucket: process.env.SUPABASE_STORAGE_BUCKET || "media" };
}

async function ensureBucket(cfg: NonNullable<ReturnType<typeof supabaseConfig>>) {
  const res = await fetch(`${cfg.url}/storage/v1/bucket`, {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.key}`, apikey: cfg.key, "Content-Type": "application/json" },
    body: JSON.stringify({ id: cfg.bucket, name: cfg.bucket, public: true }),
  });
  // 200 = created, 400/409 = already exists
  if (!res.ok && res.status !== 400 && res.status !== 409) throw new Error(`Bucket error ${res.status}`);
}

/** Saves a file and returns its public URL. Supabase Storage when configured, otherwise ./uploads. */
export async function saveUpload(data: Uint8Array, mime: UploadMime, folder: "images" | "documents"): Promise<string> {
  const { ext } = KINDS[mime];
  const now = new Date();
  const name = `${folder}/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}`;

  const cfg = supabaseConfig();
  if (cfg) {
    const put = () =>
      fetch(`${cfg.url}/storage/v1/object/${cfg.bucket}/${name}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${cfg.key}`, apikey: cfg.key, "Content-Type": mime, "Cache-Control": "31536000" },
        body: Buffer.from(data),
      });
    let res = await put();
    if (res.status === 404 || res.status === 400) {
      await ensureBucket(cfg);
      res = await put();
    }
    if (!res.ok) throw new Error(`Upload failed: ${res.status} ${await res.text()}`);
    return `${cfg.url}/storage/v1/object/public/${cfg.bucket}/${name}`;
  }

  const target = path.join(UPLOAD_DIR, name);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, data);
  return `/uploads/${name}`;
}
