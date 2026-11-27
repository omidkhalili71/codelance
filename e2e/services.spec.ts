import { expect, test } from "@playwright/test";

function cards(page: import("@playwright/test").Page) {
  return page.locator("#services article");
}

function grid(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const first = document.querySelector("#services article");
    const grid = first?.parentElement;
    if (!grid) {
      throw new Error("services grid not found");
    }
    return {
      rows: new Set(
        Array.from(grid.children, (child) =>
          Math.round(child.getBoundingClientRect().top),
        ),
      ).size,
      widthRatio:
        first!.getBoundingClientRect().width / grid.getBoundingClientRect().width,
    };
  });
}

function tokenColor(page: import("@playwright/test").Page, expression: string) {
  return page.evaluate((css) => {
    const probe = document.createElement("div");
    probe.style.color = css;
    document.body.append(probe);
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, expression);
}

// The section is commented out of app/[locale]/page.tsx for now, so these
// specs wait for it instead of failing; drop `.skip` when it comes back.
test.describe.skip("services", () => {
  test("reflows from one column to four", async ({ page }) => {
    await page.goto("/en");
    await expect(cards(page)).toHaveCount(4);

    await page.setViewportSize({ width: 420, height: 900 });
    const mobile = await grid(page);
    expect(mobile.rows).toBe(4);
    expect(mobile.widthRatio).toBeGreaterThan(0.95);

    await page.setViewportSize({ width: 900, height: 900 });
    expect((await grid(page)).rows).toBe(2);

    await page.setViewportSize({ width: 1280, height: 900 });
    const desktop = await grid(page);
    expect(desktop.rows).toBe(1);
    expect(desktop.widthRatio).toBeLessThan(0.28);
  });

  test("paints the icon chip with the accent tokens", async ({ page }) => {
    await page.goto("/en");

    const chip = cards(page).first().locator("span");
    await expect(chip).toHaveCSS(
      "color",
      await tokenColor(page, "var(--accent-strong)"),
    );
    await expect(chip).toHaveCSS(
      "border-color",
      await tokenColor(page, "var(--accent-soft)"),
    );
    await expect(chip).toHaveCSS(
      "background-color",
      await tokenColor(page, "color-mix(in oklab, var(--accent) 10%, transparent)"),
    );
  });

  test("highlights the card border on hover", async ({ page }) => {
    await page.goto("/en");

    const card = cards(page).first();
    const rest = await card.evaluate((el) => getComputedStyle(el).borderTopColor);
    expect(rest).not.toBe("rgb(127, 119, 221)");

    await card.hover();
    await expect
      .poll(async () => await card.evaluate((el) => getComputedStyle(el).borderTopColor))
      .toBe("rgb(127, 119, 221)");
  });

  test("sits below the projects section", async ({ page }) => {
    await page.goto("/en");

    const projects = await page.locator("#projects").boundingBox();
    const services = await page.locator("#services").boundingBox();
    expect(services!.y).toBeGreaterThan(projects!.y);
  });

  test("translates the copy and keeps the latin terms", async ({ page }) => {
    await page.goto("/fa");

    await expect(page.getByRole("heading", { level: 2, name: "سرویس‌ها" })).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 3, name: "طراحی به کد" }),
    ).toBeVisible();
    await expect(cards(page).first().getByText("Next.js")).toBeVisible();
    await expect(cards(page).first().locator("svg")).toBeVisible();
  });
});
