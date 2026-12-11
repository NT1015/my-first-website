import type { Metadata } from "next";
import { CatalogView, parseCatalogQuery, type RawSearchParams } from "@/components/catalog/catalog-view";
import { PageHero } from "@/components/site/page-hero";
import { isLocale } from "@/i18n/config";
import { pageContext } from "@/lib/page-context";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<RawSearchParams> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { dict, companyName } = await pageContext(params);
  const sp = await searchParams;
  // Filtered/paginated variants are not indexed separately; canonical points to the clean catalog URL.
  const filtered = Object.keys(sp).length > 0;
  return buildMetadata({ locale, path: "/products", title: dict.meta.productsTitle, description: dict.meta.productsDescription, siteName: companyName, noIndex: filtered });
}

export default async function ProductsPage({ params, searchParams }: Props) {
  const { locale, dict, p } = await pageContext(params);
  const query = parseCatalogQuery(await searchParams);
  return (
    <>
      <PageHero title={dict.catalog.title} intro={dict.catalog.intro} crumbs={[{ label: dict.nav.home, href: p("") }, { label: dict.nav.products }]} />
      <CatalogView locale={locale} dict={dict} query={query} basePath={p("/products")} />
    </>
  );
}
