import type { ReactNode } from "react";
import { SmartImage } from "@/components/ui/smart-image";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";

/** Header band for inner pages: dark navy, optional photo on the right. */
export function PageHero({
  title,
  intro,
  crumbs,
  eyebrow,
  image,
  children,
}: {
  title: string;
  intro?: string;
  crumbs: Crumb[];
  eyebrow?: string;
  image?: string | null;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      <div aria-hidden className="grid-lines absolute inset-0" />
      {image && (
        <div className="absolute inset-y-0 right-0 hidden w-[42%] lg:block">
          <SmartImage src={image} alt="" fill sizes="42vw" priority className="object-cover" />
          <div className="absolute inset-0 bg-navy-900/25" />
          <div className="absolute inset-y-0 left-0 w-px bg-white/10" />
        </div>
      )}
      <div className="container-site relative py-14 lg:py-20">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 max-w-3xl lg:max-w-[52%]">
          {eyebrow && <p className="eyebrow mb-4 text-volt-300">{eyebrow}</p>}
          <h1 className="text-[2.2rem] leading-[1.08] font-semibold text-white sm:text-5xl">{title}</h1>
          {intro && <p className="mt-6 text-lg leading-relaxed text-white/70">{intro}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
