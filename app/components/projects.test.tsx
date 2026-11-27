import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { stubMatchMedia } from "./match-media-stub";
import { projects } from "./projects-data";
import { Projects } from "./projects";

/**
 * The stub answers every media query with the same value, so `true` is the
 * four-across row and `false` is the single-column phone.
 */
function renderProjects(locale: "en" | "fa", wide = true) {
  stubMatchMedia(wide);
  const messages = locale === "en" ? enMessages : faMessages;
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Projects />
    </NextIntlClientProvider>,
  );
}

function cardTitles() {
  return screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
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

  it("keeps the row that fits the screen and offers no more button", () => {
    renderProjects("en");

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("collapses to one card on a phone and reveals the rest on tap", () => {
    renderProjects("en", false);

    const more = screen.getByRole("button", { name: enMessages.projects.moreLink });
    expect(cardTitles()).toEqual([enMessages.projects[projects[0].slug].title]);
    expect(more.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(more);
    expect(screen.getAllByRole("article")).toHaveLength(projects.length);
    expect(more.textContent).toBe(enMessages.projects.lessLink);
    expect(more.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(more);
    expect(screen.getAllByRole("article")).toHaveLength(1);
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
    expect(cardTitles()).toEqual(
      projects.map((project) => faMessages.projects[project.slug].title),
    );
    expect(screen.getAllByRole("link", { name: faMessages.projects.liveLink })).toHaveLength(2);
  });
});
