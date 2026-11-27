import { expect, test } from "@playwright/test";

const portrait = (page: import("@playwright/test").Page) =>
  page.locator('#about .aspect-4\\/5');

async function boxes(page: import("@playwright/test").Page) {
  return {
    photo: (await portrait(page).boundingBox())!,
    prose: (await page.locator("#about p").first().boundingBox())!,
  };
}

test.describe("about", () => {
  // The neighbour below is `#process` while the services section is hidden, and
  // stays below About when it comes back, so this holds either way.
  test("sits between the projects and the next section", async ({ page }) => {
    await page.goto("/en");

    const projects = await page.locator("#projects").boundingBox();
    const about = await page.locator("#about").boundingBox();
    const next = await page.locator("#process").boundingBox();

    expect(about!.y).toBeGreaterThan(projects!.y + projects!.height - 1);
    expect(next!.y).toBeGreaterThan(about!.y + about!.height - 1);
  });

  test("puts the portrait beside the prose on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/en");

    const { photo, prose } = await boxes(page);

    expect(prose.y).toBeLessThan(photo.y + photo.height);
    expect(photo.x + photo.width).toBeLessThanOrEqual(prose.x + 1);
  });

  test("stacks the portrait above the prose on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");

    // Hydration narrows the projects grid to a single card, which lifts every
    // section below it, so the row count is settled before anything is measured.
    await expect(page.locator("#projects article")).toHaveCount(1);

    const { photo, prose } = await boxes(page);

    expect(photo.y + photo.height).toBeLessThanOrEqual(prose.y + 1);
    expect(prose.x).toBeGreaterThanOrEqual(photo.x - 1);
  });

  test("mirrors the columns for Persian", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/fa");

    const { photo, prose } = await boxes(page);

    expect(prose.x + prose.width).toBeLessThanOrEqual(photo.x + 1);
  });

  test("holds a four-to-five placeholder card instead of a photo", async ({ page }) => {
    await page.goto("/en");

    const box = (await portrait(page).boundingBox())!;
    expect(box.width / box.height).toBeCloseTo(0.8, 2);
    await expect(page.locator("#about img")).toHaveCount(0);

    const accent = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.color = "var(--accent)";
      document.body.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    });

    await expect(portrait(page).locator("svg")).toHaveCSS("color", accent);
  });

  test("paints the stack badges with the accent", async ({ page }) => {
    await page.goto("/en");

    const soft = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.color = "var(--accent-soft)";
      document.body.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    });

    await expect(page.locator("#about li", { hasText: "Next.js" })).toHaveCSS(
      "border-top-color",
      soft,
    );
  });

  test("keeps the tool names latin while the bio turns Persian", async ({ page }) => {
    await page.goto("/fa");

    await expect(page.getByRole("heading", { level: 2, name: /درباره/ })).toBeVisible();
    await expect(page.locator("#about li", { hasText: "next-intl" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "About me" })).toHaveCount(0);
  });

  test("links out to the profiles from the bio", async ({ page }) => {
    await page.goto("/en");

    const github = page.locator("#about").getByRole("link", { name: "GitHub" });
    await expect(github).toHaveAttribute("href", "https://github.com/omidkhalili71");
    await expect(github).toHaveAttribute("target", "_blank");
    await expect(github).toHaveAttribute("rel", "noreferrer noopener");
    await expect(page.locator("#about").getByRole("link", { name: "LinkedIn" })).toBeVisible();
  });
});
