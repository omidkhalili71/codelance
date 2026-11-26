import { expect, test } from "@playwright/test";

function items(page: import("@playwright/test").Page) {
  return page.locator("#process li");
}

function rail(page: import("@playwright/test").Page) {
  return items(page).first().locator("span[aria-hidden]");
}

async function markerBox(page: import("@playwright/test").Page, label: string) {
  return page.getByText(label, { exact: true }).boundingBox();
}

test.describe("process", () => {
  test("runs horizontally on desktop and vertically on mobile", async ({ page }) => {
    await page.goto("/en");

    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(items(page)).toHaveCount(4);
    const desktop = await rail(page).boundingBox();
    expect(desktop!.width).toBeGreaterThan(desktop!.height * 4);
    const firstDesktop = await markerBox(page, "1");
    const lastDesktop = await markerBox(page, "4");
    expect(firstDesktop!.y).toBe(lastDesktop!.y);

    await page.setViewportSize({ width: 420, height: 900 });
    const mobile = await rail(page).boundingBox();
    expect(mobile!.height).toBeGreaterThan(mobile!.width * 4);
    const firstMobile = await markerBox(page, "1");
    const lastMobile = await markerBox(page, "4");
    expect(firstMobile!.x).toBe(lastMobile!.x);
    expect(firstMobile!.y).toBeLessThan(lastMobile!.y);
  });

  test("mirrors the timeline in Persian and switches to persian numerals", async ({
    page,
  }) => {
    await page.goto("/fa");

    const first = await markerBox(page, "۱");
    const last = await markerBox(page, "۴");
    expect(first!.x).toBeGreaterThan(last!.x);
    expect(await page.locator("#process li").count()).toBe(4);
  });

  test("paints the markers with the accent tokens", async ({ page }) => {
    await page.goto("/en");

    const marker = items(page).first().locator("span").filter({ hasText: "1" });
    const accent = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.color = "var(--accent-strong)";
      document.body.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    });

    await expect(marker).toHaveCSS("color", accent);
    await expect(marker).toHaveCSS("border-color", await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.color = "var(--accent-soft)";
      document.body.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    }));
  });

  test("keeps the copy inside the step cards", async ({ page }) => {
    await page.goto("/en");

    await expect(
      page.getByRole("heading", { level: 3, name: "Discovery" }),
    ).toBeVisible();
    await expect(
      page.getByText("The site ships with documentation", { exact: false }),
    ).toBeVisible();
  });
});
