import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";

import enMessages from "../../messages/en.json";
import { SiteHeader } from "./site-header";

vi.mock("../../i18n/navigation", () => import("./navigation-stub"));

describe("SiteHeader", () => {
  it("puts the logo at the start and the switcher at the end of the pill", () => {
    render(
      <NextIntlClientProvider locale="en" messages={enMessages}>
        <SiteHeader />
      </NextIntlClientProvider>,
    );

    const header = screen.getByRole("banner");
    const pill = header.children[0];
    const logo = screen.getByRole("img", { name: "Codelance" });
    const switcher = screen.getByRole("button", { name: /Language/ });

    expect(pill.className).toContain("rounded-full");
    expect(pill.children).toHaveLength(3);
    expect(pill.firstElementChild).toBe(logo);
    expect(pill.children[1]).toBe(screen.getByRole("navigation"));
    expect(pill.lastElementChild?.contains(switcher)).toBe(true);
  });
});
