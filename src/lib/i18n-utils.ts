import type { Localized } from "@/db/schema";
import { defaultLocale, type Locale } from "@/i18n/config";

/** Picks the text for a locale, falling back to the default language and then to any filled value. */
export function loc(value: Localized | null | undefined, locale: Locale): string {
  if (!value) return "";
  return value[locale]?.trim() || value[defaultLocale]?.trim() || value.en?.trim() || value.ru?.trim() || "";
}

/** Replaces {name} placeholders. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}

export function localePath(locale: Locale, path = ""): string {
  const clean = path.startsWith("/") ? path : path ? `/${path}` : "";
  return `/${locale}${clean === "/" ? "" : clean}`;
}

export function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "az" ? "az-Latn-AZ" : locale).format(value);
}
