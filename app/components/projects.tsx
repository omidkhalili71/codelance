"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { buttonClass } from "../ui-kit/button";
import { ProjectCard } from "../ui-kit/project-card";
import { projects } from "./projects-data";
import { useGridColumns } from "./use-grid-columns";

export function Projects() {
  const t = useTranslations("projects");
  const columns = useGridColumns();
  const [showAll, setShowAll] = useState(false);

  // Collapsed to a single row, so the section never pushes the rest of the page down.
  const visible = showAll ? projects : projects.slice(0, columns);
  const hidden = projects.length - columns;

  return (
    <section id="projects" className="scroll-mt-24 py-16 lg:py-24">
      <header className="flex flex-col gap-3 pb-10">
        <h2 className="text-3xl font-bold text-headline md:text-4xl">{t("title")}</h2>
        <p className="max-w-[56ch] text-muted">{t("subtitle")}</p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {visible.map((project) => (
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

      {hidden > 0 ? (
        <div className="flex justify-center pt-8">
          <button
            type="button"
            aria-expanded={showAll}
            className={buttonClass(undefined, "secondary")}
            onClick={() => setShowAll((current) => !current)}
          >
            {showAll ? t("lessLink") : t("moreLink")}
          </button>
        </div>
      ) : null}
    </section>
  );
}
