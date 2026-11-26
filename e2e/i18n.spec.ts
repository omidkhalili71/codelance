import { expect, test } from "@playwright/test";

const latinFont = "yekanBakhFaNum";

test.describe("locales", () => {
  test("redirects the unprefixed root to /en", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
  });

  test("English is ltr with the default font", async ({ page }) => {
    await page.goto("/en");

    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveAttribute("dir", "ltr");
    await expect(html).toHaveCSS("font-family", /ui-sans-serif/);
  });

  test("Persian is rtl with the Persian font and mirrors the pill", async ({
    page,
  }) => {
    await page.goto("/fa");

    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "fa");
    await expect(html).toHaveAttribute("dir", "rtl");
    await expect(html).toHaveCSS("font-family", new RegExp(latinFont));

    // In rtl the logo is at the inline start, which is the right edge.
    const logo = page.getByRole("img", { name: "Codelance" });
    const logoBox = await logo.boundingBox();
    const pillBox = await page.getByRole("banner").locator("> div").boundingBox();
    expect(logoBox!.x + logoBox!.width).toBeCloseTo(pillBox!.x + pillBox!.width - 24, 0);
  });
});

test.describe("language switcher", () => {
  test("switches locale while staying on the same page", async ({ page }) => {
    await page.goto("/en");

    const englishButton = page.getByRole("button", { name: /Language/ });
    await expect(englishButton).toHaveCount(1);
    await expect(englishButton).toContainText("en");
    await englishButton.click();

    const options = page.getByRole("menuitem");
    await expect(options).toHaveText(["en", "fa"]);
    await expect(options.nth(0)).toHaveAttribute("href", "/en");
    await expect(options.nth(1)).toHaveAttribute("href", "/fa");
    await expect(options.nth(0)).toHaveAttribute("aria-current", "true");

    await options.nth(1).click();

    await expect(page).toHaveURL(/\/fa$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    // The Persian option is the active one now, under the Persian label.
    const persianButton = page.getByRole("button", { name: /زبان/ });
    await expect(persianButton).toHaveCount(1);
    await expect(persianButton).toContainText("fa");
    await persianButton.click();
    await expect(page.getByRole("menuitem", { name: "fa" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  test("is keyboard operable", async ({ page }) => {
    await page.goto("/en");

    const button = page.getByRole("button", { name: /Language/ });
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(button).toHaveAttribute("aria-expanded", "false");

    await page.keyboard.press("ArrowDown");
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("menuitem", { name: "en" })).toBeFocused();

    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menuitem", { name: "fa" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("menuitem")).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test("labels and closes in Persian", async ({ page }) => {
    await page.goto("/fa");

    const button = page.getByRole("button", { name: /زبان/ });
    await button.click();
    await expect(page.getByRole("menuitem")).toHaveCount(2);

    await page.mouse.click(10, 400);
    await expect(page.getByRole("menuitem")).toHaveCount(0);
  });
});
