import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, FileText, Download } from "lucide-react";
import { ProductGallery } from "@/components/catalog/product-gallery";
import { QuoteForm } from "@/components/forms/quote-form";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { JsonLd } from "@/components/site/json-ld";
import { ProductCard } from "@/components/site/product-card";
import { buttonClass } from "@/components/ui/button";
import { isLocale } from "@/i18n/config";
import { formatPower, formatVoltage } from "@/lib/format";
import { loc } from "@/lib/i18n-utils";
import { pageContext } from "@/lib/page-context";
import { getProductBySlug, getProductOptions, getSimilarProducts } from "@/lib/queries";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const { companyName } = await pageContext(params);
  const row = await getProductBySlug(slug);
  if (!row) return {};
  const { product } = row;
  return buildMetadata({
    locale,
    path: `/products/${slug}`,
    title: `${loc(product.name, locale)}`,
    description: loc(product.summary, locale),
    siteName: companyName,
    image: product.images[0],
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const { locale, dict, p, companyName } = await pageContext(params);
  const row = await getProductBySlug(slug);
  if (!row) notFound();
  const { product, category, brand } = row;
  const [similar, options] = await Promise.all([getSimilarProducts(product.id, category.id), getProductOptions()]);
  const name = loc(product.name, locale);
  const d = dict.product;
  const datasheetHref = p(`/products/${product.slug}/datasheet`);

  const keyParams = [
    product.powerKva ? { k: d.power, v: formatPower(product.powerKva) } : null,
    product.voltageKv ? { k: d.voltage, v: formatVoltage(product.voltageKv) } : null,
    product.cooling ? { k: d.cooling, v: product.cooling } : null,
    product.phases ? { k: d.phases, v: String(product.phases) } : null,
  ].filter(Boolean) as { k: string; v: string }[];

  const price =
    product.showPrice && product.price
      ? new Intl.NumberFormat(locale, { style: "currency", currency: product.currency, maximumFractionDigits: 0 }).format(product.price)
      : null;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    model: product.model,
    sku: product.sku ?? product.model,
    description: loc(product.summary, locale),
    image: product.images.map((i) => absoluteUrl(i)),
    category: loc(category.name, locale),
    url: absoluteUrl(p(`/products/${product.slug}`)),
    ...(brand ? { brand: { "@type": "Brand", name: brand.name } } : {}),
    additionalProperty: product.specs.map((s) => ({ "@type": "PropertyValue", name: loc(s.label, locale), value: s.value })),
    ...(price
      ? { offers: { "@type": "Offer", price: product.price, priceCurrency: product.currency, availability: "https://schema.org/InStock", seller: { "@type": "Organization", name: companyName } } }
      : {}),
  };

  return (
    <>
      <div className="border-b border-steel-200 bg-steel-50">
        <div className="container-site py-4">
          <Breadcrumbs
            tone="dark"
            items={[
              { label: dict.nav.home, href: p("") },
              { label: dict.nav.products, href: p("/products") },
              { label: loc(category.name, locale), href: p(`/products/category/${category.slug}`) },
              { label: product.model },
            ]}
          />
        </div>
      </div>

      <section className="py-10 lg:py-14">
        <div className="container-site grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <ProductGallery images={product.images} alt={name} demoLabel={product.isDemo ? dict.common.demo : undefined} />
          </div>
          <div className="lg:col-span-5">
            <Link href={p(`/products/category/${category.slug}`)} className="eyebrow hover:text-volt-700">
              {loc(category.name, locale)}
            </Link>
            <h1 className="mt-4 text-[1.85rem] leading-tight font-semibold sm:text-[2.2rem]">{name}</h1>
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[0.85rem] text-steel-600">
              <div className="flex gap-2"><dt className="text-steel-400">{d.model}:</dt><dd>{product.model}</dd></div>
              {brand && <div className="flex gap-2"><dt className="text-steel-400">{d.brand}:</dt><dd>{brand.name}</dd></div>}
              {product.sku && <div className="flex gap-2"><dt className="text-steel-400">{d.sku}:</dt><dd>{product.sku}</dd></div>}
            </dl>
            <p className="mt-6 text-[1.05rem] leading-relaxed text-steel-600">{loc(product.summary, locale)}</p>

            {keyParams.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-px border border-steel-200 bg-steel-200">
                {keyParams.map((kp) => (
                  <div key={kp.k} className="bg-white p-4">
                    <dt className="text-[0.78rem] text-steel-500">{kp.k}</dt>
                    <dd className="mt-1 text-lg font-semibold text-navy-900">{kp.v}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8 flex items-baseline justify-between border-y border-steel-200 py-4">
              <span className="text-sm text-steel-500">{d.price}</span>
              <span className={price ? "text-xl font-semibold text-navy-900" : "text-steel-700"}>{price ?? d.priceOnRequest}</span>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a href="#quote" className={buttonClass("primary", "flex-1")}>{d.requestQuote}</a>
              <a href={datasheetHref} className={buttonClass("secondary", "flex-1")} target="_blank" rel="noopener">
                <Download className="size-4" strokeWidth={1.75} aria-hidden /> PDF
              </a>
            </div>
            {product.isDemo && <p className="mt-5 border-l-2 border-amber-500 bg-amber-50 px-4 py-2.5 text-[0.85rem] text-amber-900">{d.demoNote}</p>}
          </div>
        </div>
      </section>

      <section className="border-t border-steel-200 py-14 lg:py-20">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <div className="space-y-12 lg:col-span-5">
            <div>
              <h2 className="text-xl font-semibold">{d.description}</h2>
              <div className="prose-site mt-4 text-[1rem] leading-relaxed text-steel-700">
                {loc(product.description, locale).split(/\n{2,}/).map((para, i) => <p key={i}>{para}</p>)}
              </div>
            </div>
            {product.keyFeatures.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold">{d.keyFeatures}</h2>
                <ul className="mt-4 space-y-3">
                  {product.keyFeatures.map((f, i) => (
                    <li key={i} className="flex gap-3 text-steel-700">
                      <Check className="mt-1 size-4 shrink-0 text-volt-600" strokeWidth={2} aria-hidden />
                      {loc(f, locale)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {loc(product.applications, locale) && (
              <div>
                <h2 className="text-xl font-semibold">{d.applications}</h2>
                <p className="mt-4 leading-relaxed text-steel-700">{loc(product.applications, locale)}</p>
              </div>
            )}
            <div>
              <h2 className="text-xl font-semibold">{d.documents}</h2>
              <a href={datasheetHref} target="_blank" rel="noopener" className="group mt-4 flex items-center gap-4 border border-steel-200 p-4 transition-colors hover:border-navy-900">
                <span className="flex size-11 shrink-0 items-center justify-center bg-navy-900 text-white">
                  <FileText className="size-5" strokeWidth={1.5} aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-navy-900">{d.datasheet}</span>
                  <span className="block truncate text-[0.82rem] text-steel-500">
                    {product.datasheetUrl ? `${product.model}.pdf` : d.datasheetGenerated}
                  </span>
                </span>
                <span className="text-sm font-medium text-volt-600 group-hover:text-volt-700">{d.download}</span>
              </a>
            </div>
          </div>
          <div className="lg:col-span-7">
            <h2 className="text-xl font-semibold">{d.specs}</h2>
            <div className="mt-4 overflow-x-auto border border-steel-200">
              <table className="w-full text-left text-[0.95rem]">
                <thead className="bg-navy-900 text-white">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-medium">{d.parameter}</th>
                    <th scope="col" className="px-5 py-3 font-medium">{d.value}</th>
                  </tr>
                </thead>
                <tbody>
                  {product.specs.map((s, i) => (
                    <tr key={i} className="border-t border-steel-200 odd:bg-white even:bg-steel-50">
                      <th scope="row" className="px-5 py-3 font-normal text-steel-600">{loc(s.label, locale)}</th>
                      <td className="px-5 py-3 font-mono text-[0.9rem] font-medium text-navy-900">{s.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section id="quote" className="scroll-mt-24 border-t border-steel-200 bg-steel-50 py-14 lg:py-20">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">{dict.nav.requestQuote}</p>
            <h2 className="h-section mt-4">{dict.quote.title}</h2>
            <p className="mt-4 text-steel-600">{dict.quote.intro}</p>
          </div>
          <div className="border border-steel-200 bg-white p-6 sm:p-10 lg:col-span-8">
            <QuoteForm
              locale={locale}
              dict={dict.quote}
              validation={dict.validation}
              products={options.map((o) => ({ id: o.id, label: `${o.model} — ${loc(o.name, locale)}` }))}
              defaultProductId={product.id}
              requiredLabel={dict.common.required}
            />
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="py-14 lg:py-20">
          <div className="container-site">
            <h2 className="h-section">{d.similar}</h2>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {similar.map((s) => (
                <li key={s.id}><ProductCard product={s} locale={locale} dict={dict} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <JsonLd data={jsonLd} />
    </>
  );
}
