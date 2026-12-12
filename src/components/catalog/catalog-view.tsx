import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { ProductCard } from "@/components/site/product-card";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { fmt, loc } from "@/lib/i18n-utils";
import { getBrands, getCategories, getFacets, searchProducts, SORTS, type CatalogQuery } from "@/lib/queries";
import { formatVoltage } from "@/lib/format";
import { AutoSubmitSelect } from "./auto-submit-select";
import { FiltersPanel } from "./filters-panel";

const POWER_LABELS: Record<string, string> = {
  lt630: "< 630 kVA",
  "630-2500": "630 – 2 500 kVA",
  "2500-10000": "2 500 – 10 000 kVA",
  gte10000: "≥ 10 MVA",
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

export function parseCatalogQuery(sp: RawSearchParams): CatalogQuery {
  const one = (k: string) => {
    const v = sp[k];
    const s = Array.isArray(v) ? v[0] : v;
    return s ? s.slice(0, 100) : undefined;
  };
  return {
    q: one("q"),
    brand: one("brand"),
    power: one("power"),
    voltage: one("voltage"),
    cooling: one("cooling"),
    phases: one("phases"),
    sort: one("sort"),
    page: Number(one("page")) || 1,
  };
}

export async function CatalogView({
  locale,
  dict,
  query,
  category,
  basePath,
}: {
  locale: Locale;
  dict: Dictionary;
  query: CatalogQuery;
  category?: string;
  basePath: string;
}) {
  const c = dict.catalog;
  const [result, categories, brands, facets] = await Promise.all([
    searchProducts({ ...query, category }, locale),
    getCategories(),
    getBrands(),
    getFacets(category),
  ]);

  const params = (overrides: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    const merged = { ...query, ...overrides } as Record<string, string | number | undefined>;
    for (const k of ["q", "brand", "power", "voltage", "cooling", "phases", "sort", "page"]) {
      const v = merged[k];
      if (v !== undefined && v !== "" && !(k === "page" && Number(v) <= 1) && !(k === "sort" && v === "featured")) sp.set(k, String(v));
    }
    const s = sp.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  const hasFilters = !!(query.q || query.brand || query.power || query.voltage || query.cooling || query.phases);
  const selectClass = "field-input py-2 text-sm";
  const legend = "mb-2 block text-[0.8rem] font-medium tracking-wide text-steel-500 uppercase";

  const filterFields = (
    <>
      <div>
        <span className={legend}>{c.category}</span>
        <ul className="space-y-0.5">
          <li>
            <Link href={`/${locale}/products${params({ page: undefined }).replace(basePath, "")}`} className={`block px-3 py-1.5 text-sm ${!category ? "bg-navy-900 text-white" : "text-steel-700 hover:bg-steel-100"}`}>
              {c.all}
            </Link>
          </li>
          {categories.map((cat) => (
            <li key={cat.slug}>
              <Link
                href={`/${locale}/products/category/${cat.slug}${params({ page: undefined }).replace(basePath, "")}`}
                className={`flex justify-between gap-2 px-3 py-1.5 text-sm ${category === cat.slug ? "bg-navy-900 text-white" : "text-steel-700 hover:bg-steel-100"}`}
                aria-current={category === cat.slug ? "page" : undefined}
              >
                <span>{loc(cat.name, locale)}</span>
                <span className={`font-mono text-xs ${category === cat.slug ? "text-white/60" : "text-steel-400"}`}>{cat.productCount}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <label htmlFor="f-brand" className={legend}>{c.brand}</label>
        <select id="f-brand" name="brand" defaultValue={query.brand ?? ""} className={selectClass}>
          <option value="">{c.all}</option>
          {brands.map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}
        </select>
      </div>
      {facets.powerRanges.length > 0 && (
        <div>
          <label htmlFor="f-power" className={legend}>{c.power}</label>
          <select id="f-power" name="power" defaultValue={query.power ?? ""} className={selectClass}>
            <option value="">{c.all}</option>
            {facets.powerRanges.map((r) => <option key={r} value={r}>{POWER_LABELS[r]}</option>)}
          </select>
        </div>
      )}
      {facets.voltages.length > 0 && (
        <div>
          <label htmlFor="f-voltage" className={legend}>{c.voltage}</label>
          <select id="f-voltage" name="voltage" defaultValue={query.voltage ?? ""} className={selectClass}>
            <option value="">{c.all}</option>
            {facets.voltages.map((v) => <option key={v} value={String(v)}>{formatVoltage(v)}</option>)}
          </select>
        </div>
      )}
      {facets.coolings.length > 0 && (
        <div>
          <label htmlFor="f-cooling" className={legend}>{c.cooling}</label>
          <select id="f-cooling" name="cooling" defaultValue={query.cooling ?? ""} className={selectClass}>
            <option value="">{c.all}</option>
            {facets.coolings.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
        </div>
      )}
      {facets.phases.length > 1 && (
        <div>
          <label htmlFor="f-phases" className={legend}>{c.phases}</label>
          <select id="f-phases" name="phases" defaultValue={query.phases ?? ""} className={selectClass}>
            <option value="">{c.all}</option>
            {facets.phases.map((v) => <option key={v} value={String(v)}>{v}</option>)}
          </select>
        </div>
      )}
      <div className="flex gap-2">
        <button type="submit" className="h-10 flex-1 bg-navy-900 text-sm font-medium text-white hover:bg-navy-800">{c.apply}</button>
        {hasFilters && (
          <Link href={basePath} className="flex h-10 items-center border border-steel-300 px-4 text-sm text-steel-700 hover:border-navy-900">
            {c.reset}
          </Link>
        )}
      </div>
    </>
  );

  return (
    <form method="get" action={basePath} className="container-site py-12 lg:py-16">
      {/* Search + sort bar */}
      <div className="flex flex-col gap-4 border-b border-steel-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full max-w-xl">
          <label htmlFor="f-q" className="sr-only">{c.search}</label>
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-steel-400" strokeWidth={1.75} aria-hidden />
            <input id="f-q" name="q" type="search" defaultValue={query.q ?? ""} placeholder={c.searchPlaceholder} className="field-input h-12 pl-10" maxLength={100} />
          </div>
          <button type="submit" className="h-12 bg-volt-500 px-5 text-sm font-medium text-white hover:bg-volt-600">{c.search}</button>
        </div>
        <div className="flex items-center justify-between gap-4 lg:justify-end">
          <p className="text-sm text-steel-600" aria-live="polite">{fmt(c.results, { count: result.total })}</p>
          <div className="flex items-center gap-2">
            <label htmlFor="f-sort" className="text-sm text-steel-500">{c.sort}</label>
            <AutoSubmitSelect id="f-sort" name="sort" defaultValue={result.sort} className="field-input w-auto py-2 text-sm">
              {SORTS.map((s) => <option key={s} value={s}>{c.sortOptions[s]}</option>)}
            </AutoSubmitSelect>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[260px_1fr]">
        {/* Filters: collapsible on mobile, sidebar on desktop */}
        <aside>
          <FiltersPanel title={c.filters} showLabel={c.showFilters} hideLabel={c.hideFilters}>
            {filterFields}
          </FiltersPanel>
        </aside>

        <div>
          {result.items.length ? (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {result.items.map((product, i) => (
                <li key={product.id}>
                  <ProductCard product={product} locale={locale} dict={dict} priority={i < 3} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="border border-dashed border-steel-300 px-6 py-16 text-center">
              <p className="text-lg font-medium text-navy-900">{c.empty}</p>
              <p className="mt-2 text-steel-600">{c.emptyHint}</p>
              <Link href={basePath} className="mt-6 inline-block font-medium text-volt-600 hover:text-volt-700">{c.reset}</Link>
            </div>
          )}

          {result.totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-12 flex items-center justify-between border-t border-steel-200 pt-6">
              {result.page > 1 ? (
                <Link href={params({ page: result.page - 1 })} rel="prev" className="flex items-center gap-1 text-sm font-medium text-navy-900 hover:text-volt-600">
                  <ChevronLeft className="size-4" aria-hidden /> {c.prev}
                </Link>
              ) : <span />}
              <ul className="flex items-center gap-1">
                {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((n) => (
                  <li key={n}>
                    <Link
                      href={params({ page: n })}
                      aria-current={n === result.page ? "page" : undefined}
                      className={`flex size-10 items-center justify-center text-sm ${n === result.page ? "bg-navy-900 text-white" : "text-steel-700 hover:bg-steel-100"}`}
                    >
                      {n}
                    </Link>
                  </li>
                ))}
              </ul>
              {result.page < result.totalPages ? (
                <Link href={params({ page: result.page + 1 })} rel="next" className="flex items-center gap-1 text-sm font-medium text-navy-900 hover:text-volt-600">
                  {c.next} <ChevronRight className="size-4" aria-hidden />
                </Link>
              ) : <span />}
            </nav>
          )}
        </div>
      </div>
    </form>
  );
}
