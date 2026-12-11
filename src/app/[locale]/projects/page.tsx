import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { ProjectCard } from "@/components/site/project-card";
import { QuoteCta } from "@/components/site/quote-cta";
import { IMAGES } from "@/db/seed-data";
import { pageContext, type LocaleParams } from "@/lib/page-context";
import { getProjects } from "@/lib/queries";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, dict, companyName } = await pageContext(params);
  return buildMetadata({ locale, path: "/projects", title: dict.meta.projectsTitle, description: dict.meta.projectsDescription, siteName: companyName, image: IMAGES.towers });
}

export default async function ProjectsPage({ params }: LocaleParams) {
  const { locale, dict, p } = await pageContext(params);
  const projects = await getProjects();
  const hasDemo = projects.some((pr) => pr.isDemo);
  return (
    <>
      <PageHero title={dict.projects.title} intro={dict.projects.intro} image={IMAGES.towers} crumbs={[{ label: dict.nav.home, href: p("") }, { label: dict.projects.title }]} />
      <section className="py-20 lg:py-24">
        <div className="container-site">
          {hasDemo && (
            <p className="mb-10 border-l-2 border-amber-500 bg-amber-50 px-5 py-3 text-[0.92rem] text-amber-900">{dict.projects.demoNote}</p>
          )}
          {projects.length ? (
            <ul className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} locale={locale} dict={dict} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-steel-600">{dict.projects.empty}</p>
          )}
        </div>
      </section>
      <QuoteCta locale={locale} dict={dict} />
    </>
  );
}
