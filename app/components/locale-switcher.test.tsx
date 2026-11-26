import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { LocaleSwitcher } from "./locale-switcher";

vi.mock("../../i18n/navigation", () => import("./navigation-stub"));

const messages = { en: enMessages, fa: faMessages };

function renderSwitcher(locale: "en" | "fa" = "en") {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages[locale]}>
      <LocaleSwitcher />
    </NextIntlClientProvider>,
  );
}

function getButton(locale: "en" | "fa" = "en") {
  renderSwitcher(locale);
  // The accessible name is the translated label plus the visible locale code.
  return screen.getByRole("button", { name: new RegExp(`^${messages[locale].header.language}`) });
}

describe("LocaleSwitcher", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("starts collapsed and shows the selected locale", () => {
    const button = getButton();

    expect(button.textContent).toContain("en");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.getAttribute("aria-haspopup")).toBe("menu");
    expect(screen.queryAllByRole("menuitem")).toHaveLength(0);
  });

  it("shows the selected locale in Persian", () => {
    expect(getButton("fa").textContent).toContain("fa");
  });

  it("lists both locales and highlights the active one", () => {
    const button = getButton();
    fireEvent.click(button);

    const items = screen.getAllByRole("menuitem");
    expect(items.map((item) => item.textContent?.trim())).toEqual(["en", "fa"]);
    expect(items.map((item) => item.getAttribute("href"))).toEqual(["/en", "/fa"]);
    expect(items[0].getAttribute("aria-current")).toBe("true");
    expect(items[1].getAttribute("aria-current")).toBeNull();
    expect(button.getAttribute("aria-expanded")).toBe("true");
  });

  it("highlights the active locale in Persian", () => {
    const button = getButton("fa");
    fireEvent.click(button);

    const items = screen.getAllByRole("menuitem");
    expect(items[0].getAttribute("aria-current")).toBeNull();
    expect(items[1].getAttribute("aria-current")).toBe("true");
  });

  it("opens and focuses the active option from the keyboard", () => {
    const button = getButton();
    fireEvent.keyDown(button, { key: "ArrowDown" });

    const items = screen.getAllByRole("menuitem");
    expect(document.activeElement).toBe(items[0]);
  });

  it("moves focus between options and closes on Escape", () => {
    const button = getButton();
    fireEvent.click(button);
    const items = screen.getAllByRole("menuitem");

    items[0].focus();
    fireEvent.keyDown(items[0], { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[1]);

    fireEvent.keyDown(items[1], { key: "ArrowUp" });
    expect(document.activeElement).toBe(items[0]);

    fireEvent.keyDown(items[0], { key: "Escape" });
    expect(screen.queryAllByRole("menuitem")).toHaveLength(0);
    expect(document.activeElement).toBe(button);
  });

  it("closes when clicking outside of it", () => {
    const button = getButton();
    fireEvent.click(button);
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);

    fireEvent.pointerDown(document.body);
    expect(screen.queryAllByRole("menuitem")).toHaveLength(0);
  });
});
