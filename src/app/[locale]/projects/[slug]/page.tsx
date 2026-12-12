import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calendar, MapPin } from "lucide-react";
import { SmartImage } from "@/components/ui/smart-image";
import { PageHero } from "@/components/site/page-hero";
import { ProjectCard } from "@/components/site/project-card";
import { QuoteCta } from "@/components/site/quote-cta";
import { isLocale } from "@/i18n/config";
import { loc } from "@/lib/i18n-utils";
import { pageContext } from "@/lib/page-context";
import { getProjectBySlug, getProjects } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const { companyName } = await pageContext(params);
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  return buildMetadata({
    locale,
    path: `/projects/${slug}`,
    title: loc(project.title, locale),
    description: loc(project.summary, locale),
    siteName: companyName,
    image: project.images[0],
    type: "article",
    noIndex: project.isDemo,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const { locale, dict, p } = await pageContext(params);
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  const others = (await getProjects()).filter((x) => x.id !== project.id).slice(0, 3);
  const title = loc(project.title, locale);

  return (
    <>
      <PageHero
        title={title}
        intro={loc(project.summary, locale)}
        image={project.images[0]}
        crumbs={[{ label: dict.nav.home, href: p("") }, { label: dict.projects.title, href: p("/projects") }, { label: title }]}
      />
      <section className="py-16 lg:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {project.isDemo && (
              <p className="mb-8 border-l-2 border-amber-500 bg-amber-50 px-5 py-3 text-[0.92rem] text-amber-900">{dict.projects.demoNote}</p>
            )}
            <div className="prose-site text-[1.05rem] leading-relaxed text-steel-700">
              {loc(project.description, locale)
                .split(/\n{2,}/)
                .map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
            </div>
            {project.images.length > 0 && (
              <ul className="mt-12 grid gap-4 sm:grid-cols-2">
                {project.images.map((src, i) => (
                  <li key={src + i} className={`relative aspect-[4/3] bg-steel-100 ${i === 0 && project.images.length % 2 ? "sm:col-span-2 sm:aspect-[16/8]" : ""}`}>
                    <SmartImage src={src} alt={`${title} — ${i + 1}`} fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <aside className="lg:col-span-4">
            <dl className="divide-y divide-steel-200 border border-steel-200">
              <div className="flex items-center gap-4 p-5">
                <MapPin className="size-5 text-volt-600" strokeWidth={1.5} aria-hidden />
                <div>
                  <dt className="text-[0.8rem] text-steel-500">{dict.projects.location}</dt>
                  <dd className="font-medium text-navy-900">{loc(project.location, locale)}</dd>
                </div>
              </div>
              {project.projectDate && (
                <div className="flex items-center gap-4 p-5">
                  <Calendar className="size-5 text-volt-600" strokeWidth={1.5} aria-hidden />
                  <div>
                    <dt className="text-[0.8rem] text-steel-500">{dict.projects.date}</dt>
                    <dd className="font-medium text-navy-900">{project.projectDate}</dd>
                  </div>
                </div>
              )}
              {project.equipment.length > 0 && (
                <div className="p-5">
                  <dt className="text-[0.8rem] text-steel-500">{dict.projects.equipment}</dt>
                  <dd>
                    <ul className="mt-3 space-y-2">
                      {project.equipment.map((e, i) => (
                        <li key={i} className="flex gap-3 text-[0.95rem] text-steel-800">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 bg-volt-500" />
                          {loc(e, locale)}
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </aside>
        </div>
      </section>
      {others.length > 0 && (
        <section className="border-t border-steel-200 bg-steel-50 py-16 lg:py-24">
          <div className="container-site">
            <h2 className="h-section">{dict.projects.other}</h2>
            <ul className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <li key={o.id}><ProjectCard project={o} locale={locale} dict={dict} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <QuoteCta locale={locale} dict={dict} />
    </>
  );
}
