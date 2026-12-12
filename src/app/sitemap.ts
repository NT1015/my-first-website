import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { getSitemapEntries } from "@/lib/queries";
import { absoluteUrl, languageAlternates } from "@/lib/seo";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { productRows, categoryRows, projectRows } = await getSitemapEntries();
  const now = new Date();
  const entry = (path: string, priority: number, lastModified = now, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] = "weekly") =>
    locales.map((l) => ({
      url: absoluteUrl(`/${l}${path === "/" ? "" : path}`),
      lastModified,
      changeFrequency,
      priority,
      alternates: { languages: languageAlternates(path) },
    }));

  return [
    ...entry("/", 1, now, "daily"),
    ...entry("/products", 0.9, now, "daily"),
    ...entry("/about", 0.6, now, "monthly"),
    ...entry("/services", 0.7, now, "monthly"),
    ...entry("/projects", 0.6),
    ...entry("/contact", 0.6, now, "monthly"),
    ...entry("/quote", 0.5, now, "monthly"),
    ...categoryRows.flatMap((c) => entry(`/products/category/${c.slug}`, 0.8)),
    ...productRows.flatMap((p) => entry(`/products/${p.slug}`, 0.8, p.updatedAt)),
    ...projectRows.flatMap((p) => entry(`/projects/${p.slug}`, 0.5, now, "monthly")),
  ];
}
