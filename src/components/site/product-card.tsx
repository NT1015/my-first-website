import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { loc } from "@/lib/i18n-utils";
import type { ProductCardData } from "@/lib/queries";
import { formatPower, formatVoltage } from "@/lib/format";

export function ProductCard({ product, locale, dict, priority }: { product: ProductCardData; locale: Locale; dict: Dictionary; priority?: boolean }) {
  const href = `/${locale}/products/${product.slug}`;
  const name = loc(product.name, locale);
  const specs = [
    product.powerKva ? { k: dict.product.power, v: formatPower(product.powerKva) } : null,
    product.voltageKv ? { k: dict.product.voltage, v: formatVoltage(product.voltageKv) } : null,
    product.cooling ? { k: dict.product.cooling, v: product.cooling } : null,
    !product.cooling && product.phases ? { k: dict.product.phases, v: String(product.phases) } : null,
  ].filter(Boolean).slice(0, 3) as { k: string; v: string }[];

  return (
    <article className="group relative flex h-full flex-col border border-steel-200 bg-white transition-colors hover:border-navy-900">
      <div className="relative aspect-[4/3] overflow-hidden bg-steel-100">
        <SmartImage
          src={product.images[0] ?? ""}
          alt={name}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {product.isDemo && (
          <span className="absolute top-3 left-3 bg-white/95 px-2 py-1 font-mono text-[0.65rem] font-medium tracking-[0.14em] text-amber-800 uppercase">
            {dict.common.demo}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="font-mono text-[0.72rem] tracking-[0.08em] text-steel-500 uppercase">
          {loc(product.categoryName, locale)}
        </p>
        <h3 className="mt-2 text-[1.05rem] leading-snug font-semibold text-navy-900">
          <Link href={href} className="after:absolute after:inset-0">
            {name}
          </Link>
        </h3>
        <p className="mt-1.5 font-mono text-[0.8rem] text-steel-600">{product.model}</p>
        {specs.length > 0 && (
          <dl className="mt-4 grid grid-cols-3 border-t border-steel-200 pt-4">
            {specs.map((s) => (
              <div key={s.k} className="min-w-0 pr-2">
                <dt className="truncate text-[0.7rem] text-steel-500">{s.k}</dt>
                <dd className="mt-0.5 truncate text-[0.88rem] font-medium text-steel-800">{s.v}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-auto flex items-center justify-between pt-5">
          {product.showPrice && product.price ? (
            <span className="text-[0.95rem] font-semibold text-navy-900">
              {new Intl.NumberFormat(locale, { style: "currency", currency: product.currency, maximumFractionDigits: 0 }).format(product.price)}
            </span>
          ) : (
            <span className="text-[0.85rem] text-steel-500">{dict.product.priceOnRequest}</span>
          )}
          <span className="flex items-center gap-1 text-[0.85rem] font-medium text-volt-600">
            {dict.common.viewDetails}
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={1.75} aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}
