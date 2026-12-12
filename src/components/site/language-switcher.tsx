"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { locales, localeNames, type Locale } from "@/i18n/config";

export function LanguageSwitcher({ current, label, tone = "light" }: { current: Locale; label: string; tone?: "light" | "dark" }) {
  const pathname = usePathname() || `/${current}`;
  const search = useSearchParams()?.toString();
  const rest = pathname.replace(/^\/(az|ru|en)(?=\/|$)/, "");
  return (
    <nav aria-label={label} className="flex items-center">
      {locales.map((l, i) => {
        const active = l === current;
        const href = `/${l}${rest}${search ? `?${search}` : ""}`;
        const color =
          tone === "light"
            ? active ? "text-white" : "text-white/55 hover:text-white"
            : active ? "text-navy-900" : "text-steel-500 hover:text-navy-900";
        return (
          <span key={l} className="flex items-center">
            {i > 0 && <span aria-hidden className={tone === "light" ? "mx-2 text-white/20" : "mx-2 text-steel-300"}>/</span>}
            <Link
              href={href}
              hrefLang={l}
              lang={l}
              aria-current={active ? "true" : undefined}
              title={localeNames[l]}
              className={`font-mono text-xs font-medium tracking-[0.12em] uppercase transition-colors ${color}`}
            >
              {l}
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
