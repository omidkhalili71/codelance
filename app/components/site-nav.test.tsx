import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { navSections } from "./nav-data";
import { SiteNav } from "./site-nav";

type ObserverEntry = { isIntersecting: boolean; target: Element };

class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  private readonly callback: (entries: ObserverEntry[]) => void;

  constructor(callback: (entries: ObserverEntry[]) => void) {
    this.callback = callback;
    FakeIntersectionObserver.instances.push(this);
  }

  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }

  enter(id: string) {
    this.callback([{ isIntersecting: true, target: document.getElementById(id)! }]);
  }
}

function renderNav(locale: "en" | "fa" = "en") {
  const messages = locale === "en" ? enMessages : faMessages;
  return render(
    <>
      <NextIntlClientProvider locale={locale} messages={messages}>
        <SiteNav />
      </NextIntlClientProvider>
      {navSections.map((id) => (
        <div id={id} key={id} />
      ))}
    </>,
  );
}

function openPanel() {
  fireEvent.click(screen.getByRole("button", { name: enMessages.header.menu.open }));
}

function link(name: string) {
  return screen.getByRole("link", { name });
}

describe("SiteNav", () => {
  beforeEach(() => {
    FakeIntersectionObserver.instances.length = 0;
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  });

  it("links to every section without leaving the page", () => {
    renderNav();

    for (const id of navSections) {
      const item = link(enMessages.header.nav[id]);
      expect(item.getAttribute("href")).toBe(`#${id}`);
      expect(item.getAttribute("aria-current")).toBeNull();
    }
  });

  it("marks the section the viewport is reading", () => {
    renderNav();

    act(() => {
      FakeIntersectionObserver.instances[0]?.enter("services");
    });

    expect(link("Services").getAttribute("aria-current")).toBe("location");
    expect(link("Projects").getAttribute("aria-current")).toBeNull();
  });

  it("opens the panel on the button and closes it again on Escape", () => {
    renderNav();
    const button = screen.getByRole("button", { name: enMessages.header.menu.open });

    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.getElementById("nav-panel")).toBeNull();

    fireEvent.click(button);

    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.getAttribute("aria-controls")).toBe("nav-panel");
    expect(screen.getAllByRole("link", { name: "Contact" })).toHaveLength(2);

    fireEvent.keyDown(button, { key: "Escape" });

    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  it("closes when a link is chosen or the page is clicked elsewhere", () => {
    renderNav();

    openPanel();
    const panel = document.getElementById("nav-panel");
    expect(panel).toBeTruthy();
    fireEvent.click(within(panel!).getByRole("link", { name: "Process" }));
    expect(document.getElementById("nav-panel")).toBeNull();

    openPanel();
    fireEvent.pointerDown(document.body);
    expect(document.getElementById("nav-panel")).toBeNull();
  });

  it("translates the labels and the disclosure for Persian", () => {
    renderNav("fa");

    expect(
      screen.getByRole("navigation", { name: faMessages.header.navigation }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: faMessages.header.menu.open }),
    ).toBeTruthy();
    for (const id of navSections) {
      expect(screen.getByRole("link", { name: faMessages.header.nav[id] })).toBeTruthy();
    }
    expect(screen.queryByText(enMessages.header.nav.projects)).toBeNull();
  });
});
