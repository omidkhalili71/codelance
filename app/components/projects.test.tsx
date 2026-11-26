import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { projects } from "./projects-data";
import { Projects } from "./projects";

function renderProjects(locale: "en" | "fa") {
  const messages = locale === "en" ? enMessages : faMessages;
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Projects />
    </NextIntlClientProvider>,
  );
}

describe("Projects", () => {
  it("renders one card per project with translated copy", () => {
    renderProjects("en");

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(projects.length);

    for (const project of projects) {
      const copy = enMessages.projects[project.slug];
      expect(
        screen.getByRole("heading", { level: 3, name: copy.title }),
      ).toBeTruthy();
      expect(screen.getByText(copy.summary)).toBeTruthy();
      expect(screen.getByAltText(copy.alt)).toBeTruthy();
    }
  });

  it("exposes the section as the #projects anchor target", () => {
    renderProjects("en");

    const section = document.getElementById("projects");
    expect(section?.querySelector("h2")?.textContent).toBe(enMessages.projects.title);
  });

  it("lists the tech tags of each card", () => {
    renderProjects("en");

    const firstCard = screen.getAllByRole("article")[0];
    const tags = firstCard.querySelectorAll("ul li");
    expect(Array.from(tags).map((tag) => tag.textContent)).toEqual(projects[0].tags);
  });

  it("only renders the live and source links a project provides", () => {
    renderProjects("en");

    const { liveLink, sourceLink } = enMessages.projects;
    expect(screen.getAllByRole("link", { name: liveLink })).toHaveLength(2);
    expect(screen.getAllByRole("link", { name: sourceLink })).toHaveLength(2);

    const designSystemCard = screen
      .getAllByRole("article")
      .find((card) => card.textContent?.includes(enMessages.projects.designSystem.title));
    expect(designSystemCard?.querySelectorAll("a")).toHaveLength(0);
  });

  it("switches the copy to Persian", () => {
    renderProjects("fa");

    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      faMessages.projects.title,
    );
    expect(
      screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent),
    ).toEqual(projects.map((project) => faMessages.projects[project.slug].title));
    expect(screen.getAllByRole("link", { name: faMessages.projects.liveLink })).toHaveLength(2);
  });
});
