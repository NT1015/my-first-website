import Link from "next/link";
import { Clock, Mail, Phone } from "lucide-react";
import { Suspense } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { loc } from "@/lib/i18n-utils";
import { getCategories, getSiteSettings } from "@/lib/queries";
import { LanguageSwitcher } from "./language-switcher";
import { Logo } from "./logo";
import { SiteNav } from "./site-nav";

export async function SiteHeader({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [settings, categories] = await Promise.all([getSiteSettings(), getCategories()]);
  const p = (path: string) => `/${locale}${path}`;

  return (
    <>
      <div className="hidden bg-navy-950 text-[0.8rem] text-white/65 md:block">
        <div className="container-site flex h-10 items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-2 transition-colors hover:text-white">
              <Phone className="size-3.5" strokeWidth={1.75} aria-hidden /> {settings.phone}
            </a>
            <a href={`mailto:${settings.email}`} className="flex items-center gap-2 transition-colors hover:text-white">
              <Mail className="size-3.5" strokeWidth={1.75} aria-hidden /> {settings.email}
            </a>
            <span className="hidden items-center gap-2 xl:flex">
              <Clock className="size-3.5" strokeWidth={1.75} aria-hidden /> {loc(settings.hours, locale)}
            </span>
          </div>
          <Suspense>
            <LanguageSwitcher current={locale} label={dict.nav.language} />
          </Suspense>
        </div>
      </div>
      <header className="sticky top-0 z-50 border-b border-steel-200 bg-white">
        <div className="container-site flex h-[72px] items-center justify-between gap-6">
          <Link href={p("")} aria-label={loc(settings.companyName, locale)} className="shrink-0">
            <Logo mark={settings.brandMark} />
          </Link>
          <SiteNav
            locale={locale}
            items={[
              { href: p(""), label: dict.nav.home },
              { href: p("/about"), label: dict.nav.about },
              { href: p("/services"), label: dict.nav.services },
              { href: p("/projects"), label: dict.nav.projects },
              { href: p("/contact"), label: dict.nav.contact },
            ]}
            productsItem={{ href: p("/products"), label: dict.nav.products }}
            categories={categories.map((c) => ({ href: p(`/products/category/${c.slug}`), label: loc(c.name, locale) }))}
            allCategoriesLabel={dict.nav.allCategories}
            quote={{ href: p("/quote"), label: dict.nav.requestQuote }}
            labels={{ menu: dict.nav.menu, close: dict.nav.close, language: dict.nav.language }}
            phone={settings.phone}
          />
        </div>
      </header>
    </>
  );
}
