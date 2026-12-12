import type { Metadata } from "next";
import { Check } from "lucide-react";
import { PageHero } from "@/components/site/page-hero";
import { QuoteCta } from "@/components/site/quote-cta";
import { SectionHeading } from "@/components/site/section-heading";
import { ServiceIcon } from "@/components/site/service-icon";
import { IMAGES } from "@/db/seed-data";
import { pageContext, type LocaleParams } from "@/lib/page-context";
import { buildMetadata } from "@/lib/seo";
import { activeServices } from "@/lib/services";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, dict, companyName } = await pageContext(params);
  return buildMetadata({ locale, path: "/services", title: dict.meta.servicesTitle, description: dict.meta.servicesDescription, siteName: companyName, image: IMAGES.engineer });
}

export default async function ServicesPage({ params }: LocaleParams) {
  const { locale, dict, settings, p, companyName } = await pageContext(params);
  const s = dict.services;
  const keys = activeServices(settings);
  return (
    <>
      <PageHero title={s.title} intro={s.intro} image={IMAGES.engineer} crumbs={[{ label: dict.nav.home, href: p("") }, { label: s.title }]} />
      <section className="py-20 lg:py-28">
        <div className="container-site">
          <ul className="grid gap-px border border-steel-200 bg-steel-200 md:grid-cols-2">
            {keys.map((key, i) => {
              const item = s.items[key];
              return (
                <li key={key} id={key} className="flex flex-col bg-white p-8 lg:p-10">
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center bg-navy-900 text-white">
                      <ServiceIcon name={key} />
                    </span>
                    <span className="font-mono text-sm text-steel-400">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h2 className="mt-8 text-2xl font-semibold">{item.title}</h2>
                  <p className="mt-3 text-[1.02rem] leading-relaxed text-steel-600">{item.text}</p>
                  <ul className="mt-6 space-y-2.5 border-t border-steel-200 pt-6">
                    {item.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-3 text-[0.95rem] text-steel-700">
                        <Check className="mt-0.5 size-4 shrink-0 text-volt-600" strokeWidth={2} aria-hidden />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section className="border-t border-steel-200 bg-steel-50 py-20 lg:py-28">
        <div className="container-site">
          <SectionHeading eyebrow={s.title} title={s.process.title} />
          <ol className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {s.process.steps.map((step, i) => (
              <li key={step.title} className="border-t-2 border-navy-900 pt-6">
                <span className="font-mono text-sm text-volt-600">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-steel-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <QuoteCta locale={locale} dict={dict} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: keys.map((k, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: { "@type": "Service", name: s.items[k].title, description: s.items[k].text, provider: { "@type": "Organization", name: companyName } },
            })),
          }).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
