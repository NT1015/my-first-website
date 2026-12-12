import type { Metadata } from "next";
import { localeTags, locales, defaultLocale, type Locale } from "@/i18n/config";
import { IMAGES } from "@/db/seed-data";

export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
  return raw.replace(/\/$/, "");
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

/** hreflang alternates for a path that exists in every locale (path without the locale prefix). */
export function languageAlternates(path: string) {
  const suffix = path === "/" || path === "" ? "" : path;
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeTags[l]] = absoluteUrl(`/${l}${suffix}`);
  languages["x-default"] = absoluteUrl(`/${defaultLocale}${suffix}`);
  return languages;
}

export function buildMetadata({
  locale,
  path,
  title,
  description,
  image,
  siteName,
  noIndex,
  type = "website",
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  image?: string | null;
  siteName: string;
  noIndex?: boolean;
  type?: "website" | "article";
}): Metadata {
  const suffix = path === "/" ? "" : path;
  const url = absoluteUrl(`/${locale}${suffix}`);
  // Unsplash images are cropped to the Open Graph format; other images are used as uploaded.
  const ogImage = (image || IMAGES.hero).replace(/([?&])w=2000/, "$1w=1200&h=630");
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: {
      type,
      url,
      title,
      description,
      siteName,
      locale: localeTags[locale].replace("-", "_"),
      alternateLocale: locales.filter((l) => l !== locale).map((l) => localeTags[l].replace("-", "_")),
      images: [{ url: absoluteUrl(ogImage), width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl(ogImage)] },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}
