import { ButtonLink } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";

export function QuoteCta({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <section className="relative overflow-hidden bg-volt-600 text-white">
      <div aria-hidden className="grid-lines absolute inset-0 opacity-60" />
      <div className="container-site relative flex flex-col gap-8 py-16 lg:flex-row lg:items-center lg:justify-between lg:py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl leading-tight font-semibold text-white sm:text-4xl">{dict.home.cta.title}</h2>
          <p className="mt-4 text-lg leading-relaxed text-white/80">{dict.home.cta.text}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={`/${locale}/quote`} variant="light" arrow>
            {dict.home.cta.button}
          </ButtonLink>
          <ButtonLink href={`/${locale}/contact`} variant="outline-light">
            {dict.nav.contact}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
