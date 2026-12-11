import "server-only";
import { and, asc, desc, eq, gt, gte, inArray, lt, ne, sql, type SQL } from "drizzle-orm";
import { cache } from "react";
import { getDb, schema } from "@/db";
import type { Locale } from "@/i18n/config";
import { defaultSiteSettings, SITE_SETTINGS_KEY, siteSettingsSchema, type SiteSettings } from "./site-settings";

const { products, categories, brands, projects, banners, settings } = schema;

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const db = await getDb();
  const [row] = await db.select().from(settings).where(eq(settings.key, SITE_SETTINGS_KEY));
  if (!row) return defaultSiteSettings;
  const parsed = siteSettingsSchema.safeParse({ ...defaultSiteSettings, ...(row.value as object) });
  return parsed.success ? parsed.data : defaultSiteSettings;
});

export const getCategories = cache(async () => {
  const db = await getDb();
  return db
    .select({
      id: categories.id,
      slug: categories.slug,
      name: categories.name,
      description: categories.description,
      image: categories.image,
      productCount: sql<number>`(select count(*)::int from ${products} p where p.category_id = ${categories.id} and p.active)`,
    })
    .from(categories)
    .where(eq(categories.active, true))
    .orderBy(asc(categories.sortOrder), asc(categories.id));
});

export const getBrands = cache(async () => {
  const db = await getDb();
  return db.select().from(brands).where(eq(brands.active, true)).orderBy(asc(brands.name));
});

export const getActiveBanner = cache(async () => {
  const db = await getDb();
  const [banner] = await db
    .select()
    .from(banners)
    .where(eq(banners.active, true))
    .orderBy(asc(banners.sortOrder), desc(banners.id))
    .limit(1);
  return banner ?? null;
});

const productCardColumns = {
  id: products.id,
  slug: products.slug,
  model: products.model,
  name: products.name,
  summary: products.summary,
  images: products.images,
  powerKva: products.powerKva,
  voltageKv: products.voltageKv,
  cooling: products.cooling,
  phases: products.phases,
  price: products.price,
  currency: products.currency,
  showPrice: products.showPrice,
  isDemo: products.isDemo,
  categoryName: categories.name,
  categorySlug: categories.slug,
  brandName: brands.name,
};

export type ProductCardData = Awaited<ReturnType<typeof getFeaturedProducts>>[number];

export const getFeaturedProducts = cache(async (limit = 4) => {
  const db = await getDb();
  return db
    .select(productCardColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(brands, eq(products.brandId, brands.id))
    .where(and(eq(products.active, true), eq(products.featured, true)))
    .orderBy(asc(products.sortOrder), desc(products.id))
    .limit(limit);
});

export const POWER_RANGES = [
  { id: "lt630", min: 0, max: 630 },
  { id: "630-2500", min: 630, max: 2500 },
  { id: "2500-10000", min: 2500, max: 10000 },
  { id: "gte10000", min: 10000, max: null },
] as const;
export type PowerRangeId = (typeof POWER_RANGES)[number]["id"];

export const SORTS = ["featured", "newest", "nameAsc", "nameDesc", "powerAsc", "powerDesc"] as const;
export type SortId = (typeof SORTS)[number];

export type CatalogQuery = {
  q?: string;
  category?: string;
  brand?: string;
  power?: string;
  voltage?: string;
  cooling?: string;
  phases?: string;
  sort?: string;
  page?: number;
};

export const PAGE_SIZE = 12;

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (m) => `\\${m}`);
}

export async function searchProducts(query: CatalogQuery, locale: Locale) {
  const db = await getDb();
  const conditions: SQL[] = [eq(products.active, true)];

  const q = query.q?.trim().slice(0, 100);
  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    conditions.push(
      sql`(${products.name}->>'az' ilike ${pattern} or ${products.name}->>'ru' ilike ${pattern} or ${products.name}->>'en' ilike ${pattern} or ${products.model} ilike ${pattern} or coalesce(${products.sku}, '') ilike ${pattern} or ${products.summary}->>${locale} ilike ${pattern})`,
    );
  }
  if (query.category) conditions.push(eq(categories.slug, query.category));
  if (query.brand) conditions.push(eq(brands.slug, query.brand));
  const range = POWER_RANGES.find((r) => r.id === query.power);
  if (range) {
    conditions.push(gte(products.powerKva, range.min));
    if (range.max !== null) conditions.push(lt(products.powerKva, range.max));
  }
  const voltage = Number(query.voltage);
  if (query.voltage && Number.isFinite(voltage)) conditions.push(eq(products.voltageKv, voltage));
  if (query.cooling) conditions.push(eq(products.cooling, query.cooling));
  const phases = Number(query.phases);
  if (query.phases && Number.isInteger(phases)) conditions.push(eq(products.phases, phases));

  const where = and(...conditions);
  const nameExpr = sql`${products.name}->>${locale}`;
  const sort = (SORTS as readonly string[]).includes(query.sort ?? "") ? (query.sort as SortId) : "featured";
  const orderBy = {
    featured: [desc(products.featured), asc(products.sortOrder), desc(products.id)],
    newest: [desc(products.createdAt), desc(products.id)],
    nameAsc: [asc(nameExpr)],
    nameDesc: [desc(nameExpr)],
    powerAsc: [sql`${products.powerKva} asc nulls last`, asc(nameExpr)],
    powerDesc: [sql`${products.powerKva} desc nulls last`, asc(nameExpr)],
  }[sort];

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(brands, eq(products.brandId, brands.id))
    .where(where);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(query.page ?? 1)), totalPages);

  const items = await db
    .select(productCardColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(brands, eq(products.brandId, brands.id))
    .where(where)
    .orderBy(...orderBy)
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return { items, total, page, totalPages, sort };
}

/** Distinct values of filterable parameters among active products (optionally within a category). */
export async function getFacets(categorySlug?: string) {
  const db = await getDb();
  const base = and(eq(products.active, true), categorySlug ? eq(categories.slug, categorySlug) : undefined);
  const rows = await db
    .select({
      voltageKv: products.voltageKv,
      cooling: products.cooling,
      phases: products.phases,
      powerKva: products.powerKva,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .where(base);
  const uniq = <T,>(arr: (T | null)[]) => [...new Set(arr.filter((v): v is T => v !== null && v !== undefined))];
  const powers = rows.map((r) => r.powerKva).filter((v): v is number => v !== null);
  return {
    voltages: uniq(rows.map((r) => r.voltageKv)).sort((a, b) => a - b),
    coolings: uniq(rows.map((r) => r.cooling)).sort(),
    phases: uniq(rows.map((r) => r.phases)).sort((a, b) => a - b),
    powerRanges: POWER_RANGES.filter((r) => powers.some((p) => p >= r.min && (r.max === null || p < r.max))).map(
      (r) => r.id,
    ),
  };
}

export const getProductBySlug = cache(async (slug: string) => {
  const db = await getDb();
  const [row] = await db
    .select({ product: products, category: categories, brand: brands })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(brands, eq(products.brandId, brands.id))
    .where(and(eq(products.slug, slug), eq(products.active, true)))
    .limit(1);
  return row ?? null;
});

export async function getSimilarProducts(productId: number, categoryId: number, limit = 4) {
  const db = await getDb();
  return db
    .select(productCardColumns)
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(brands, eq(products.brandId, brands.id))
    .where(and(eq(products.active, true), eq(products.categoryId, categoryId), ne(products.id, productId)))
    .orderBy(desc(products.featured), asc(products.sortOrder))
    .limit(limit);
}

export async function getProductOptions() {
  const db = await getDb();
  return db
    .select({ id: products.id, model: products.model, name: products.name })
    .from(products)
    .where(eq(products.active, true))
    .orderBy(asc(products.sortOrder), asc(products.id));
}

export async function getProductsByIds(ids: number[]) {
  if (!ids.length) return [];
  const db = await getDb();
  return db.select().from(products).where(inArray(products.id, ids));
}

export const getProjects = cache(async (limit?: number) => {
  const db = await getDb();
  const query = db
    .select()
    .from(projects)
    .where(eq(projects.active, true))
    .orderBy(asc(projects.sortOrder), desc(projects.id));
  return limit ? query.limit(limit) : query;
});

export const getProjectBySlug = cache(async (slug: string) => {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.slug, slug), eq(projects.active, true)))
    .limit(1);
  return row ?? null;
});

export async function getSitemapEntries() {
  const db = await getDb();
  const [productRows, categoryRows, projectRows] = await Promise.all([
    db.select({ slug: products.slug, updatedAt: products.updatedAt }).from(products).where(eq(products.active, true)),
    db.select({ slug: categories.slug }).from(categories).where(eq(categories.active, true)),
    db.select({ slug: projects.slug }).from(projects).where(eq(projects.active, true)),
  ]);
  return { productRows, categoryRows, projectRows };
}

export async function countActiveProducts() {
  const db = await getDb();
  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(products)
    .where(and(eq(products.active, true), gt(products.id, 0)));
  return n;
}
