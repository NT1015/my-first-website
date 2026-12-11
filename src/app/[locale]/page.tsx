import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";
import { ProductCard } from "@/components/site/product-card";
import { ProjectCard } from "@/components/site/project-card";
import { QuoteCta } from "@/components/site/quote-cta";
import { SectionHeading } from "@/components/site/section-heading";
import { ServiceIcon } from "@/components/site/service-icon";
import { IMAGES } from "@/db/seed-data";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { loc } from "@/lib/i18n-utils";
import { getActiveBanner, getCategories, getFeaturedProducts, getProjects, getSiteSettings } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { activeServices } from "@/lib/services";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const [dict, settings] = await Promise.all([getDictionary(locale), getSiteSettings()]);
  const name = loc(settings.companyName, locale);
  return {
    ...buildMetadata({ locale, path: "/", title: `${name} — ${dict.meta.defaultTitle}`, description: dict.meta.defaultDescription, siteName: name }),
    title: { absolute: `${name} — ${dict.meta.defaultTitle}` },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const [dict, settings, banner, categories, featured, projects] = await Promise.all([
    getDictionary(locale),
    getSiteSettings(),
    getActiveBanner(),
    getCategories(),
    getFeaturedProducts(4),
    getProjects(3),
  ]);
  const p = (path: string) => `/${locale}${path}`;
  const productTotal = categories.reduce((s, c) => s + c.productCount, 0);
  const services = activeServices(settings).slice(0, 6);

  const hero = {
    eyebrow: banner ? loc(banner.eyebrow, locale) : dict.home.hero.eyebrow,
    title: banner ? loc(banner.title, locale) : dict.home.hero.title,
    subtitle: banner ? loc(banner.subtitle, locale) : dict.home.hero.subtitle,
    image: banner?.image ?? IMAGES.hero,
    primary: { label: banner ? loc(banner.primaryLabel, locale) : dict.home.hero.ctaProducts, href: p(banner?.primaryHref ?? "/products") },
    secondary:
      banner?.secondaryHref && banner.secondaryLabel
        ? { label: loc(banner.secondaryLabel, locale), href: p(banner.secondaryHref) }
        : banner
          ? null
          : { label: dict.home.hero.ctaContact, href: p("/contact") },
  };

  const facts = [
    { value: String(categories.length), label: dict.home.facts.categories },
    { value: String(productTotal), label: dict.home.facts.products },
    { value: dict.home.facts.standards, label: dict.home.facts.standardsLabel },
    { value: String(locales.length), label: dict.home.facts.languages },
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white">
        <SmartImage src={hero.image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-navy-950/45" />
        <div className="container-site flex min-h-[620px] flex-col justify-center py-24 lg:min-h-[720px]">
          <div className="max-w-3xl">
            <p className="eyebrow flex items-center gap-3 text-volt-300">
              <span aria-hidden className="h-px w-10 bg-volt-400" />
              {hero.eyebrow}
            </p>
            <h1 className="h-display mt-6 text-white">{hero.title}</h1>
            <p className="mt-7 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl">{hero.subtitle}</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href={hero.primary.href} arrow>
                {hero.primary.label}
              </ButtonLink>
              {hero.secondary && (
                <ButtonLink href={hero.secondary.href} variant="outline-light">
                  {hero.secondary.label}
                </ButtonLink>
              )}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 bg-navy-950/70">
          <dl className="container-site grid grid-cols-2 lg:grid-cols-4">
            {facts.map((f, i) => (
              <div
                key={f.label}
                className={`flex flex-col-reverse py-7 ${i % 2 === 1 ? "border-l border-white/10 pl-6" : "pr-6"} ${i >= 2 ? "border-t border-white/10 lg:border-t-0" : ""} ${i >= 1 ? "lg:border-l lg:pl-8" : ""}`}
              >
                <dt className="mt-1 text-[0.85rem] text-white/55">{f.label}</dt>
                <dd className="text-2xl font-semibold text-white sm:text-[1.7rem]">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* About */}
      <section className="py-20 lg:py-28">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[5/4] bg-steel-100">
            <SmartImage src={IMAGES.factoryInterior} alt={dict.home.about.title} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <SectionHeading index="01" eyebrow={dict.home.about.eyebrow} title={dict.home.about.title} />
            <p className="mt-6 text-[1.05rem] leading-relaxed text-steel-600">{dict.home.about.text}</p>
            <ul className="mt-8 grid gap-px border border-steel-200 bg-steel-200 sm:grid-cols-2">
              {dict.about.directions.items.slice(0, 4).map((item) => (
                <li key={item} className="flex gap-3 bg-white p-4 text-[0.92rem] text-steel-700">
                  <span aria-hidden className="mt-2 size-1.5 shrink-0 bg-volt-500" />
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink href={p("/about")} variant="secondary" arrow className="mt-10">
              {dict.home.about.cta}
            </ButtonLink>
          </div>
        </div>
      </section>

      {/* Advantages */}
      <section className="border-y border-steel-200 bg-steel-50 py-20 lg:py-28">
        <div className="container-site">
          <SectionHeading index="02" eyebrow={dict.home.advantages.eyebrow} title={dict.home.advantages.title} />
          <ol className="mt-14 grid gap-px border border-steel-200 bg-steel-200 sm:grid-cols-2 lg:grid-cols-3">
            {dict.home.advantages.items.map((a, i) => (
              <li key={a.title} className="bg-white p-8">
                <span className="font-mono text-sm text-volt-600">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-lg font-semibold">{a.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-steel-600">{a.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 lg:py-28">
        <div className="container-site">
          <SectionHeading
            index="03"
            eyebrow={dict.home.categories.eyebrow}
            title={dict.home.categories.title}
            text={dict.home.categories.text}
            action={
              <Link href={p("/products")} className="inline-flex items-center gap-2 font-medium text-volt-600 hover:text-volt-700">
                {dict.common.viewAll} <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
              </Link>
            }
          />
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {categories.map((c, i) => (
              <li key={c.slug} className={i < 2 ? "xl:col-span-1" : ""}>
                <Link href={p(`/products/category/${c.slug}`)} className="group relative flex aspect-[16/9] flex-col justify-end overflow-hidden bg-navy-900 p-5 text-white sm:aspect-[4/4.4]">
                  <SmartImage src={c.image ?? ""} alt="" fill sizes="(min-width: 1280px) 20vw, (min-width: 640px) 50vw, 100vw" className="object-cover opacity-60 transition duration-500 group-hover:scale-[1.04] group-hover:opacity-45" />
                  <div aria-hidden className="absolute inset-0 bg-navy-950/35" />
                  <span className="absolute top-5 left-5 font-mono text-xs text-white/70">{String(i + 1).padStart(2, "0")}</span>
                  <ArrowUpRight className="absolute top-5 right-5 size-5 text-white/60 transition group-hover:text-white" strokeWidth={1.5} aria-hidden />
                  <div className="relative">
                    <h3 className="text-[1.05rem] leading-snug font-semibold text-white">{loc(c.name, locale)}</h3>
                    <p className="mt-1.5 font-mono text-[0.72rem] text-white/65">
                      {c.productCount} {dict.common.products}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="border-t border-steel-200 bg-steel-50 py-20 lg:py-28">
          <div className="container-site">
            <SectionHeading
              index="04"
              eyebrow={dict.home.featured.eyebrow}
              title={dict.home.featured.title}
              action={
                <Link href={p("/products")} className="inline-flex items-center gap-2 font-medium text-volt-600 hover:text-volt-700">
                  {dict.common.viewAll} <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
                </Link>
              }
            />
            <ul className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {featured.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} locale={locale} dict={dict} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Services */}
      <section className="relative overflow-hidden bg-navy-900 py-20 text-white lg:py-28">
        <div aria-hidden className="grid-lines absolute inset-0" />
        <div className="container-site relative">
          <SectionHeading
            index="05"
            tone="light"
            eyebrow={dict.home.services.eyebrow}
            title={dict.home.services.title}
            action={
              <Link href={p("/services")} className="inline-flex items-center gap-2 font-medium text-volt-300 hover:text-white">
                {dict.common.viewAll} <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
              </Link>
            }
          />
          <ul className="mt-14 grid gap-px border border-white/10 bg-white/10 md:grid-cols-2 lg:grid-cols-4">
            {services.slice(0, 4).map((key) => (
              <li key={key} className="bg-navy-900 p-8">
                <ServiceIcon name={key} className="size-7 text-volt-400" />
                <h3 className="mt-8 text-lg font-semibold text-white">{dict.services.items[key].title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-white/65">{dict.services.items[key].text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Projects */}
      <section className="py-20 lg:py-28">
        <div className="container-site">
          <SectionHeading
            index="06"
            eyebrow={dict.home.projects.eyebrow}
            title={dict.home.projects.title}
            action={
              projects.length > 0 && (
                <Link href={p("/projects")} className="inline-flex items-center gap-2 font-medium text-volt-600 hover:text-volt-700">
                  {dict.common.viewAll} <ArrowRight className="size-4" strokeWidth={1.75} aria-hidden />
                </Link>
              )
            }
          />
          {projects.length ? (
            <ul className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} locale={locale} dict={dict} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-10 text-steel-600">{dict.home.projects.empty}</p>
          )}
        </div>
      </section>

      <QuoteCta locale={locale} dict={dict} />
    </>
  );
}
