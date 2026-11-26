import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { contact } from "./contact-data";
import { Contact } from "./contact";

function renderContact(locale: "en" | "fa") {
  const messages = locale === "en" ? enMessages : faMessages;
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <Contact />
    </NextIntlClientProvider>,
  );
}

describe("Contact", () => {
  it("asks for the brief and opens a prefilled mail", () => {
    renderContact("en");

    expect(
      screen.getByRole("heading", { level: 2, name: enMessages.contact.title }),
    ).toBeTruthy();
    expect(screen.getByText(enMessages.contact.summary)).toBeTruthy();

    const mail = screen.getByRole("link", { name: enMessages.contact.emailCta });
    expect(mail.getAttribute("href")).toBe(
      `mailto:${contact.email}?subject=${encodeURIComponent(
        enMessages.contact.emailSubject,
      )}`,
    );
  });

  it("links out to the profiles safely", () => {
    renderContact("en");

    const profiles = [
      ["GitHub", contact.github],
      ["LinkedIn", contact.linkedin],
    ] as const;

    for (const [label, href] of profiles) {
      const link = screen.getByRole("link", { name: label });
      expect(link.getAttribute("href")).toBe(href);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noreferrer noopener");
      expect(link.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    }
  });

  it("translates the call to action and the subject for Persian", () => {
    renderContact("fa");

    expect(
      screen.getByRole("heading", { level: 2, name: faMessages.contact.title }),
    ).toBeTruthy();
    expect(screen.getByText(faMessages.contact.summary)).toBeTruthy();

    const mail = screen.getByRole("link", { name: faMessages.contact.emailCta });
    expect(mail.getAttribute("href")).toContain(
      encodeURIComponent(faMessages.contact.emailSubject),
    );
  });
});
