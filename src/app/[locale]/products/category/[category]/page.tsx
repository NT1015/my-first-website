import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogView, parseCatalogQuery, type RawSearchParams } from "@/components/catalog/catalog-view";
import { PageHero } from "@/components/site/page-hero";
import { isLocale } from "@/i18n/config";
import { loc } from "@/lib/i18n-utils";
import { pageContext } from "@/lib/page-context";
import { getCategories } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; category: string }>; searchParams: Promise<RawSearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, category } = await params;
  if (!isLocale(locale)) return {};
  const { companyName } = await pageContext(params);
  const cat = (await getCategories()).find((c) => c.slug === category);
  if (!cat) return {};
  const sp = await searchParams;
  return buildMetadata({
    locale,
    path: `/products/category/${cat.slug}`,
    title: loc(cat.name, locale),
    description: loc(cat.description, locale),
    siteName: companyName,
    image: cat.image,
    noIndex: Object.keys(sp).length > 0,
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { category } = await params;
  const { locale, dict, p } = await pageContext(params);
  const cat = (await getCategories()).find((c) => c.slug === category);
  if (!cat) notFound();
  const query = parseCatalogQuery(await searchParams);
  const name = loc(cat.name, locale);
  return (
    <>
      <PageHero
        eyebrow={dict.catalog.category}
        title={name}
        intro={loc(cat.description, locale)}
        image={cat.image}
        crumbs={[{ label: dict.nav.home, href: p("") }, { label: dict.nav.products, href: p("/products") }, { label: name }]}
      />
      <CatalogView locale={locale} dict={dict} query={query} category={cat.slug} basePath={p(`/products/category/${cat.slug}`)} />
    </>
  );
}
