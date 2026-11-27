import { expect, test } from "@playwright/test";

// Mirrors nav-data.ts; "services" is commented out there while the section is
// hidden from the page.
const sections = ["projects", "about", /* "services", */ "process", "contact"];

test.describe("header navigation", () => {
  test("lists the sections inline on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/en");

    const nav = page.getByRole("navigation", { name: "Section navigation" });
    for (const label of ["Projects", "About me", /* "Services", */ "Process", "Contact"]) {
      await expect(nav.getByRole("link", { name: label, exact: true })).toBeVisible();
    }

    await expect(nav.getByRole("link", { name: "Projects", exact: true })).toHaveAttribute(
      "href",
      "#projects",
    );
    await expect(nav.getByRole("button")).toBeHidden();
  });

  test("jumps to a section and marks the link current", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/en");

    await page.getByRole("link", { name: "Process", exact: true }).click();

    await expect.poll(() => page.url()).toContain("#process");
    await expect(page.locator("#process")).toBeInViewport();

    const link = page.getByRole("link", { name: "Process", exact: true });
    await expect(link).toHaveAttribute("aria-current", "location");
    await expect(page.getByRole("link", { name: "Contact", exact: true })).not.toHaveAttribute(
      "aria-current",
      "location",
    );
  });

  test("follows the reading position without a click", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/en");

    await page.evaluate(() =>
      document.getElementById("process")?.scrollIntoView(),
    );

    await expect
      .poll(() =>
        page
          .getByRole("link", { name: "Process", exact: true })
          .getAttribute("aria-current"),
      )
      .toBe("location");
  });

  test("keeps the anchor on the current locale", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/fa");

    await page.getByRole("link", { name: "تماس", exact: true }).click();

    await expect.poll(() => page.url()).toBe("http://localhost:3200/fa#contact");
  });

  test("collapses into a menu button on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");

    const button = page.getByRole("button", { name: "Open menu" });
    await expect(button).toBeVisible();
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await expect(button).toHaveAttribute("aria-controls", "nav-panel");
    await expect(page.locator("#nav-panel")).toHaveCount(0);

    await button.click();

    const panel = page.locator("#nav-panel");
    await expect(panel).toBeVisible();
    await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await expect(panel.getByRole("link")).toHaveCount(sections.length);

    await panel.getByRole("link", { name: "Contact", exact: true }).click();
    await expect(panel).toHaveCount(0);
    await expect.poll(() => page.url()).toContain("#contact");
  });

  test("closes on Escape and on a click outside the menu", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");

    const button = page.getByRole("button", { name: "Open menu" });
    await button.click();
    await expect(page.locator("#nav-panel")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.locator("#nav-panel")).toHaveCount(0);
    await expect(button).toBeFocused();

    await button.click();
    await page.mouse.click(196, 600);
    await expect(page.locator("#nav-panel")).toHaveCount(0);
  });

  test("holds the page still while the menu is open", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");

    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.locator("#nav-panel")).toBeVisible();

    await page.mouse.wheel(0, 500);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await page.keyboard.press("Escape");
    await page.mouse.wheel(0, 500);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });

  test("keeps the menu button at the inline end on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    for (const locale of ["en", "fa"]) {
      await page.goto(`/${locale}`);

      const menu = await page
        .getByRole("button", { name: locale === "en" ? "Open menu" : "باز کردن فهرست" })
        .boundingBox();
      const language = await page
        .getByRole("button", { name: locale === "en" ? /^Language/ : /^زبان/ })
        .boundingBox();
      const pill = await page.getByRole("banner").locator("> div").boundingBox();

      expect(menu).toBeTruthy();
      expect(language).toBeTruthy();

      // Rightmost control in English, leftmost in Persian, and never stranded
      // in the middle of the pill.
      if (locale === "en") {
        expect(menu!.x).toBeGreaterThan(language!.x + language!.width);
        expect(pill!.x + pill!.width - (menu!.x + menu!.width)).toBeLessThanOrEqual(24);
      } else {
        expect(menu!.x + menu!.width).toBeLessThan(language!.x);
        expect(menu!.x - pill!.x).toBeLessThanOrEqual(24);
      }
    }
  });

  test("names the menu in Persian", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/fa");

    await page.getByRole("button", { name: "باز کردن فهرست" }).click();
    await expect(
      page.getByRole("button", { name: "بستن فهرست", exact: true }),
    ).toBeVisible();

    const panel = page.locator("#nav-panel");
    await expect(panel.getByRole("link", { name: "پروژه‌ها", exact: true })).toBeVisible();
    await expect(panel.getByRole("link", { name: "Projects", exact: true })).toHaveCount(0);
  });

  test("scrolls by hand when motion is reduced", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en");
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "smooth");
  });
});
