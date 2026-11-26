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
  it("asks for the brief and keeps a direct address as the way out", () => {
    renderContact("en");

    expect(
      screen.getByRole("heading", { level: 2, name: enMessages.contact.title }),
    ).toBeTruthy();
    expect(screen.getByText(enMessages.contact.summary)).toBeTruthy();
    expect(screen.getByRole("form", { name: enMessages.contact.form.formLabel })).toBeTruthy();

    const mail = screen.getByRole("link", { name: enMessages.contact.emailFallback });
    expect(mail.getAttribute("href")).toBe(
      `mailto:${contact.email}?subject=${encodeURIComponent(
        enMessages.contact.emailSubject,
      )}`,
    );
  });

  it("links out to the profiles safely", () => {
    renderContact("en");

    const profiles = [
      ["LinkedIn", contact.linkedin],
      ["WhatsApp", contact.whatsapp],
      ["Telegram", contact.telegram],
    ] as const;

    for (const [label, href] of profiles) {
      const link = screen.getByRole("link", { name: label });
      expect(link.getAttribute("href")).toBe(href);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toBe("noreferrer noopener");
      expect(link.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    }

    expect(screen.queryByRole("link", { name: "GitHub" })).toBeNull();
  });

  it("translates the form and the fallback link for Persian", () => {
    renderContact("fa");

    expect(
      screen.getByRole("heading", { level: 2, name: faMessages.contact.title }),
    ).toBeTruthy();
    expect(screen.getByRole("form", { name: faMessages.contact.form.formLabel })).toBeTruthy();
    expect(screen.getByLabelText(faMessages.contact.form.messageLabel)).toBeTruthy();

    const mail = screen.getByRole("link", { name: faMessages.contact.emailFallback });
    expect(mail.getAttribute("href")).toContain(
      encodeURIComponent(faMessages.contact.emailSubject),
    );
  });
});
