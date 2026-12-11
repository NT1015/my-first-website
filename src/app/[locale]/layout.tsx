import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import "@/styles/globals.css";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { JsonLd } from "@/components/site/json-ld";
import { isLocale, localeTags } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { loc } from "@/lib/i18n-utils";
import { getSiteSettings } from "@/lib/queries";
import { absoluteUrl, siteUrl } from "@/lib/seo";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
  display: "swap",
});
const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#0a1a30",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const [dict, settings] = await Promise.all([getDictionary(locale), getSiteSettings()]);
  const name = loc(settings.companyName, locale);
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${name} — ${dict.meta.defaultTitle}`, template: `%s | ${name}` },
    description: dict.meta.defaultDescription,
    applicationName: name,
    formatDetection: { telephone: false },
    icons: { icon: "/icon.svg" },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [dict, settings] = await Promise.all([getDictionary(locale), getSiteSettings()]);

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: loc(settings.companyName, locale),
    url: absoluteUrl(`/${locale}`),
    logo: absoluteUrl("/icon.svg"),
    email: settings.email,
    telephone: settings.phone,
    address: { "@type": "PostalAddress", streetAddress: loc(settings.address, locale) },
    sameAs: Object.values(settings.socials).filter((s) => /^https:\/\//.test(s)),
  };

  return (
    <html lang={localeTags[locale]} className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-[100] bg-volt-500 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          {dict.common.skipToContent}
        </a>
        {settings.demoMode && (
          <div className="border-b border-amber-300/60 bg-amber-50 text-amber-900">
            <p className="container-site py-2 text-center text-[0.8rem] leading-snug">
              <span className="mr-2 font-mono text-[0.7rem] font-medium tracking-[0.14em] uppercase">{dict.common.demo}</span>
              {dict.demoNotice.text}
            </p>
          </div>
        )}
        <SiteHeader locale={locale} dict={dict} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter locale={locale} dict={dict} />
        <JsonLd data={organization} />
      </body>
    </html>
  );
}
