import "server-only";
import { headers } from "next/headers";

type Bucket = { count: number; resetAt: number };
const globalStore = globalThis as unknown as { __rateLimit?: Map<string, Bucket> };
const store = (globalStore.__rateLimit ??= new Map());

/**
 * Simple fixed-window limiter kept in memory. It protects a single server instance;
 * on multi-instance hosting it still slows down abuse per instance.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = store.get(key);
  if (!bucket || bucket.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    if (store.size > 10_000) {
      for (const [k, b] of store) if (b.resetAt < now) store.delete(k);
    }
    return true;
  }
  bucket.count += 1;
  return bucket.count <= limit;
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
