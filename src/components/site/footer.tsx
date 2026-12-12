import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { loc } from "@/lib/i18n-utils";
import { getCategories, getSiteSettings } from "@/lib/queries";
import { Logo } from "./logo";
import { SocialLinks } from "./social-links";

export async function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [settings, categories] = await Promise.all([getSiteSettings(), getCategories()]);
  const p = (path: string) => `/${locale}${path}`;
  const year = new Date().getFullYear();
  const heading = "mb-5 font-mono text-[0.7rem] font-medium tracking-[0.16em] text-white/45 uppercase";
  const link = "text-[0.92rem] text-white/75 transition-colors hover:text-white";

  return (
    <footer className="bg-navy-950 text-white">
      <div className="container-site grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Link href={p("")} aria-label={loc(settings.companyName, locale)}>
            <Logo mark={settings.brandMark} tone="light" />
          </Link>
          <p className="mt-6 max-w-sm text-[0.95rem] leading-relaxed text-white/60">{dict.footer.about}</p>
          <SocialLinks socials={settings.socials} className="mt-8" />
        </div>
        <div className="lg:col-span-2">
          <h2 className={heading}>{dict.footer.company}</h2>
          <ul className="space-y-3">
            <li><Link className={link} href={p("/about")}>{dict.nav.about}</Link></li>
            <li><Link className={link} href={p("/services")}>{dict.nav.services}</Link></li>
            <li><Link className={link} href={p("/projects")}>{dict.nav.projects}</Link></li>
            <li><Link className={link} href={p("/contact")}>{dict.nav.contact}</Link></li>
            <li><Link className={link} href={p("/quote")}>{dict.nav.requestQuote}</Link></li>
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h2 className={heading}>{dict.footer.catalog}</h2>
          <ul className="space-y-3">
            {categories.slice(0, 7).map((c) => (
              <li key={c.slug}>
                <Link className={link} href={p(`/products/category/${c.slug}`)}>{loc(c.name, locale)}</Link>
              </li>
            ))}
            <li><Link className="text-[0.92rem] text-volt-300 hover:text-white" href={p("/products")}>{dict.common.viewAll} →</Link></li>
          </ul>
        </div>
        <div className="lg:col-span-3">
          <h2 className={heading}>{dict.footer.contact}</h2>
          <address className="space-y-3 not-italic">
            <p><a className={link} href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}>{settings.phone}</a></p>
            {settings.phoneSecondary && (
              <p><a className={link} href={`tel:${settings.phoneSecondary.replace(/[^+\d]/g, "")}`}>{settings.phoneSecondary}</a></p>
            )}
            <p><a className={link} href={`mailto:${settings.email}`}>{settings.email}</a></p>
            <p className="text-[0.92rem] leading-relaxed text-white/60">{loc(settings.address, locale)}</p>
            <p className="text-[0.92rem] text-white/60">{loc(settings.hours, locale)}</p>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-3 py-6 text-[0.8rem] text-white/45 md:flex-row md:items-center md:justify-between">
          <p>© {year} {loc(settings.companyName, locale)}. {dict.footer.rights}</p>
          <p>
            {settings.demoMode && <span className="mr-4 font-mono tracking-wider uppercase">{dict.common.demoContent}</span>}
            {dict.footer.photoCredit}
          </p>
        </div>
      </div>
    </footer>
  );
}
