import Link from "next/link";
import { MapPin } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import type { Project } from "@/db/schema";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { loc } from "@/lib/i18n-utils";

export function ProjectCard({ project, locale, dict }: { project: Project; locale: Locale; dict: Dictionary }) {
  const title = loc(project.title, locale);
  return (
    <article className="group relative flex h-full flex-col">
      <div className="relative aspect-[16/10] overflow-hidden bg-steel-100">
        <SmartImage src={project.images[0] ?? ""} alt={title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        {project.isDemo && (
          <span className="absolute top-3 left-3 bg-amber-100 px-2 py-1 font-mono text-[0.65rem] font-medium tracking-[0.14em] text-amber-900 uppercase">
            {dict.common.demo}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col border-b border-steel-200 pt-5 pb-6">
        <div className="flex items-center gap-4 font-mono text-[0.75rem] text-steel-500">
          {project.projectDate && <span>{project.projectDate}</span>}
          <span className="flex items-center gap-1.5"><MapPin className="size-3.5" strokeWidth={1.75} aria-hidden />{loc(project.location, locale)}</span>
        </div>
        <h3 className="mt-3 text-lg leading-snug font-semibold text-navy-900">
          <Link href={`/${locale}/projects/${project.slug}`} className="after:absolute after:inset-0 group-hover:text-volt-600">
            {title}
          </Link>
        </h3>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-steel-600">{loc(project.summary, locale)}</p>
      </div>
    </article>
  );
}
