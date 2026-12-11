import type { Metadata } from "next";
import { QuoteForm } from "@/components/forms/quote-form";
import { PageHero } from "@/components/site/page-hero";
import { loc } from "@/lib/i18n-utils";
import { pageContext } from "@/lib/page-context";
import { getProductOptions } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";
import { isLocale } from "@/i18n/config";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ product?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { dict, companyName } = await pageContext(params);
  return buildMetadata({ locale, path: "/quote", title: dict.meta.quoteTitle, description: dict.meta.quoteDescription, siteName: companyName });
}

export default async function QuotePage({ params, searchParams }: Props) {
  const { locale, dict, settings, p } = await pageContext(params);
  const { product } = await searchParams;
  const options = await getProductOptions();
  const productId = Number(product);
  const defaultProductId = options.some((o) => o.id === productId) ? productId : undefined;

  return (
    <>
      <PageHero title={dict.quote.title} intro={dict.quote.intro} crumbs={[{ label: dict.nav.home, href: p("") }, { label: dict.quote.title }]} />
      <section className="py-16 lg:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="border border-steel-200 p-6 sm:p-10 lg:col-span-8">
            <QuoteForm
              locale={locale}
              dict={dict.quote}
              validation={dict.validation}
              products={options.map((o) => ({ id: o.id, label: `${o.model} — ${loc(o.name, locale)}` }))}
              defaultProductId={defaultProductId}
              requiredLabel={dict.common.required}
            />
          </div>
          <aside className="lg:col-span-4">
            <div className="bg-navy-900 p-8 text-white">
              <h2 className="text-lg font-semibold text-white">{dict.contact.infoTitle}</h2>
              <dl className="mt-6 space-y-4 text-[0.95rem]">
                <div><dt className="text-white/50">{dict.contact.phone}</dt><dd><a href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`} className="hover:text-volt-300">{settings.phone}</a></dd></div>
                <div><dt className="text-white/50">{dict.contact.email}</dt><dd><a href={`mailto:${settings.email}`} className="hover:text-volt-300">{settings.email}</a></dd></div>
                <div><dt className="text-white/50">{dict.contact.hours}</dt><dd>{loc(settings.hours, locale)}</dd></div>
              </dl>
            </div>
            <ol className="mt-6 space-y-4">
              {dict.services.process.steps.map((s, i) => (
                <li key={s.title} className="flex gap-4 border-b border-steel-200 pb-4">
                  <span className="font-mono text-sm text-volt-600">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="font-medium text-navy-900">{s.title}</p>
                    <p className="mt-1 text-sm text-steel-600">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </section>
    </>
  );
}
