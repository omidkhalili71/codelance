import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SiteHeader } from "./site-header";

describe("SiteHeader", () => {
  it("puts the logo at the start of the pill", () => {
    render(<SiteHeader />);

    const header = screen.getByRole("banner");
    const pill = header.children[0];
    const logo = screen.getByRole("img", { name: "Codelance" });

    expect(pill.className).toContain("rounded-full");
    expect(pill.contains(logo)).toBe(true);
    expect(pill.children).toHaveLength(1);
  });
});
