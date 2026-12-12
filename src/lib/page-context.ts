import "server-only";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { loc } from "./i18n-utils";
import { getSiteSettings } from "./queries";

export type LocaleParams = { params: Promise<{ locale: string }> };

export async function pageContext(params: Promise<{ locale: string }>) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const [dict, settings] = await Promise.all([getDictionary(locale), getSiteSettings()]);
  const companyName = loc(settings.companyName, locale);
  const p = (path: string) => `/${locale}${path}`;
  return { locale, dict, settings, companyName, p };
}
