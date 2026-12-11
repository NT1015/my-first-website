import type { Localized } from "@/db/schema";

export function str(fd: FormData, key: string, max = 10000): string {
  const v = fd.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function optStr(fd: FormData, key: string, max = 10000): string | null {
  return str(fd, key, max) || null;
}

export function num(fd: FormData, key: string): number | null {
  const raw = str(fd, key).replace(",", ".");
  if (!raw) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

export function int(fd: FormData, key: string, fallback = 0): number {
  const n = num(fd, key);
  return n === null ? fallback : Math.round(n);
}

export function bool(fd: FormData, key: string): boolean {
  const v = fd.get(key);
  return v === "on" || v === "true" || v === "1";
}

export function localized(fd: FormData, key: string, max = 10000): Localized {
  return { az: str(fd, `${key}.az`, max), ru: str(fd, `${key}.ru`, max), en: str(fd, `${key}.en`, max) };
}

/** Lines of three textareas (one item per line) zipped into a list of localized items. */
export function localizedLines(fd: FormData, key: string): Localized[] {
  const split = (l: "az" | "ru" | "en") =>
    str(fd, `${key}.${l}`, 20000)
      .split(/\r?\n/)
      .map((s) => s.trim());
  const az = split("az"), ru = split("ru"), en = split("en");
  const n = Math.max(az.length, ru.length, en.length);
  const out: Localized[] = [];
  for (let i = 0; i < n; i++) {
    const item = { az: az[i] ?? "", ru: ru[i] ?? "", en: en[i] ?? "" };
    if (item.az || item.ru || item.en) out.push(item);
  }
  return out;
}

export function json<T>(fd: FormData, key: string, fallback: T): T {
  try {
    const raw = str(fd, key, 200000);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

/** Accepts only http(s) URLs or site-relative paths (blocks javascript: and similar). */
export function safeUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.trim();
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export type AdminFormState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };
