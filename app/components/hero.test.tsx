import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { Hero } from "./hero";
import { stubMatchMedia } from "./match-media-stub";

function renderHero(locale: "en" | "fa") {
  stubMatchMedia(true);
  const messages = locale === "en" ? enMessages : faMessages;
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Hero />
    </NextIntlClientProvider>,
  );
}

describe("Hero", () => {
  it("shows the headline, subheading and both calls to action", () => {
    renderHero("en");

    expect(
      screen.getByRole("heading", { level: 1 }).textContent,
    ).toBe(enMessages.hero.title);
    expect(screen.getByText(enMessages.hero.subtitle)).toBeTruthy();

    const portfolio = screen.getByRole("link", {
      name: enMessages.hero.portfolioCta,
    });
    const request = screen.getByRole("link", {
      name: enMessages.hero.projectCta,
    });
    expect(portfolio.getAttribute("href")).toBe("#projects");
    expect(request.getAttribute("href")).toBe("mailto:omidkhalili7120@gmail.com");
  });

  it("translates the copy for Persian", () => {
    renderHero("fa");

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      faMessages.hero.title,
    );
    expect(
      screen.getByRole("link", { name: faMessages.hero.portfolioCta }),
    ).toBeTruthy();
  });
});
