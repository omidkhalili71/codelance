import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { aboutStack } from "./about-data";
import { About } from "./about";
import { contact } from "./contact-data";

function badge(name: string) {
  const item = screen.getByText(name).closest("li");
  expect(item).toBeTruthy();
  return item!;
}

function renderAbout(locale: "en" | "fa") {
  const messages = locale === "en" ? enMessages : faMessages;
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <About />
    </NextIntlClientProvider>,
  );
}

describe("About", () => {
  it("introduces the developer in three paragraphs", () => {
    renderAbout("en");

    expect(
      screen.getByRole("heading", { level: 2, name: enMessages.about.title }),
    ).toBeTruthy();
    for (const key of ["p1", "p2", "p3"] as const) {
      expect(screen.getByText(enMessages.about[key])).toBeTruthy();
    }
  });

  it("holds a placeholder portrait card until the real photo arrives", () => {
    const { container } = renderAbout("en");

    const frame = container.querySelector(".aspect-4\\/5");
    expect(frame).toBeTruthy();
    expect(frame?.querySelector("svg")).toBeTruthy();
    expect(container.querySelector("img")).toBeNull();
  });

  it("lists the stack under a translated heading", () => {
    renderAbout("en");

    expect(
      screen.getByRole("heading", { level: 3, name: enMessages.about.stackLabel }),
    ).toBeTruthy();
    for (const name of aboutStack) {
      expect(badge(name).className).toContain("border-accent-soft");
    }
  });

  it("keeps the latin tool names while the prose turns Persian", () => {
    renderAbout("fa");

    expect(
      screen.getByRole("heading", { level: 2, name: faMessages.about.title }),
    ).toBeTruthy();
    expect(screen.getByText(faMessages.about.p2)).toBeTruthy();
    expect(badge("next-intl").textContent).toBe("next-intl");
    expect(screen.queryByText(enMessages.about.p1)).toBeNull();
  });

  it("links out to the profiles safely", () => {
    renderAbout("en");

    for (const [label, href] of [
      ["GitHub", contact.github],
      ["LinkedIn", contact.linkedin],
    ] as const) {
      const link = screen.getByRole("link", { name: label });
      expect(link.getAttribute("href")).toBe(href);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noreferrer noopener");
    }
  });
});
