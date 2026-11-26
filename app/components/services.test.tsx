import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { services } from "./services-data";
import { Services } from "./services";

function renderServices(locale: "en" | "fa") {
  const messages = locale === "en" ? enMessages : faMessages;
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Services />
    </NextIntlClientProvider>,
  );
}

describe("Services", () => {
  it("renders an icon, a title and a description per service", () => {
    renderServices("en");

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(services.length);
    expect(document.querySelectorAll("#services svg")).toHaveLength(services.length);

    for (const service of services) {
      const copy = enMessages.services[service.slug];
      expect(
        screen.getByRole("heading", { level: 3, name: copy.title }),
      ).toBeTruthy();
      expect(screen.getByText(copy.description)).toBeTruthy();
    }
  });

  it("keeps the decorative icons out of the accessibility tree", () => {
    renderServices("en");

    for (const icon of Array.from(document.querySelectorAll("#services svg"))) {
      expect(icon.getAttribute("aria-hidden")).toBe("true");
    }
  });

  it("exposes the section as the #services anchor target", () => {
    renderServices("en");

    const section = document.getElementById("services");
    expect(section?.querySelector("h2")?.textContent).toBe(enMessages.services.title);
    expect(section?.querySelector("p")?.textContent).toBe(enMessages.services.subtitle);
  });

  it("translates the copy for Persian", () => {
    renderServices("fa");

    expect(
      screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent),
    ).toEqual(services.map((service) => faMessages.services[service.slug].title));
    expect(
      screen.getByText(faMessages.services.bilingual.description),
    ).toBeTruthy();
  });
});
