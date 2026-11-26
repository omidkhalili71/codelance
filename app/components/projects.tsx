import { useTranslations } from "next-intl";

import { ProjectCard } from "../ui-kit/project-card";
import { projects } from "./projects-data";

export function Projects() {
  const t = useTranslations("projects");

  return (
    <section id="projects" className="scroll-mt-24 py-16 lg:py-24">
      <header className="flex flex-col gap-3 pb-10">
        <h2 className="text-3xl font-bold text-headline md:text-4xl">{t("title")}</h2>
        <p className="max-w-[56ch] text-muted">{t("subtitle")}</p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
        {projects.map((project) => (
          <ProjectCard
            key={project.slug}
            alt={t(`${project.slug}.alt`)}
            image={project.image}
            links={[
              ...(project.live ? [{ href: project.live, label: t("liveLink") }] : []),
              ...(project.source
                ? [{ href: project.source, label: t("sourceLink") }]
                : []),
            ]}
            summary={t(`${project.slug}.summary`)}
            tags={project.tags}
            title={t(`${project.slug}.title`)}
          />
        ))}
      </div>
    </section>
  );
}
