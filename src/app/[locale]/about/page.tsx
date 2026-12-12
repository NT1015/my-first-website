import type { Metadata } from "next";
import { SmartImage } from "@/components/ui/smart-image";
import { PageHero } from "@/components/site/page-hero";
import { QuoteCta } from "@/components/site/quote-cta";
import { SectionHeading } from "@/components/site/section-heading";
import { IMAGES } from "@/db/seed-data";
import { pageContext, type LocaleParams } from "@/lib/page-context";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, dict, companyName } = await pageContext(params);
  return buildMetadata({ locale, path: "/about", title: dict.meta.aboutTitle, description: dict.meta.aboutDescription, siteName: companyName, image: IMAGES.factoryInterior });
}

export default async function AboutPage({ params }: LocaleParams) {
  const { locale, dict, p } = await pageContext(params);
  const a = dict.about;
  return (
    <>
      <PageHero title={a.title} intro={a.intro} image={IMAGES.factoryInterior} crumbs={[{ label: dict.nav.home, href: p("") }, { label: a.title }]} />

      <section className="py-20 lg:py-28">
        <div className="container-site grid gap-px border border-steel-200 bg-steel-200 md:grid-cols-2">
          {[a.mission, a.vision].map((block, i) => (
            <article key={block.title} className="bg-white p-8 lg:p-12">
              <p className="font-mono text-sm text-volt-600">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-6 text-2xl font-semibold">{block.title}</h2>
              <p className="mt-4 text-[1.05rem] leading-relaxed text-steel-600">{block.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-steel-200 bg-steel-50 py-20 lg:py-28">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow={dict.nav.about} title={a.directions.title} />
            <div className="relative mt-10 aspect-[4/3] bg-steel-200">
              <SmartImage src={IMAGES.substation} alt={a.directions.title} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
            </div>
          </div>
          <ol className="divide-y divide-steel-200 border-y border-steel-200 lg:col-span-7 lg:self-end">
            {a.directions.items.map((item, i) => (
              <li key={item} className="flex items-baseline gap-6 py-5">
                <span className="font-mono text-sm text-steel-400">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-lg text-navy-900">{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20 lg:py-28">
        <div className="container-site grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading eyebrow={a.quality.title} title={a.quality.title} text={a.quality.text} />
          </div>
          <ul className="space-y-4">
            {a.quality.items.map((item) => (
              <li key={item} className="flex gap-4 border-l-2 border-volt-500 bg-steel-50 px-6 py-5 text-[1.02rem] text-steel-700">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-steel-200 bg-steel-50 py-20 lg:py-28">
        <div className="container-site">
          <SectionHeading eyebrow={dict.home.advantages.eyebrow} title={a.advantagesTitle} />
          <ol className="mt-14 grid gap-px border border-steel-200 bg-steel-200 sm:grid-cols-2 lg:grid-cols-3">
            {dict.home.advantages.items.map((item, i) => (
              <li key={item.title} className="bg-white p-8">
                <span className="font-mono text-sm text-volt-600">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-lg font-semibold">{item.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-steel-600">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <QuoteCta locale={locale} dict={dict} />
    </>
  );
}
