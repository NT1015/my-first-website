import Link from "next/link";
import { absoluteUrl } from "@/lib/seo";
import { JsonLd } from "./json-ld";

export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items, tone = "light" }: { items: Crumb[]; tone?: "light" | "dark" }) {
  const light = tone === "light";
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.8rem] ${light ? "text-white/55" : "text-steel-500"}`}>
          {items.map((c, i) => (
            <li key={i} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden className={light ? "text-white/30" : "text-steel-300"}>/</span>}
              {c.href && i < items.length - 1 ? (
                <Link href={c.href} className={light ? "hover:text-white" : "hover:text-navy-900"}>
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className={light ? "text-white/85" : "text-steel-700"}>
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.label,
            ...(c.href ? { item: absoluteUrl(c.href) } : {}),
          })),
        }}
      />
    </>
  );
}
