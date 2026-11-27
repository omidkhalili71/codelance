import { expect, test } from "@playwright/test";

function cards(page: import("@playwright/test").Page) {
  return page.locator("#projects article");
}

async function gridMetrics(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const first = document.querySelector("#projects article");
    const grid = first?.parentElement;
    if (!grid) {
      throw new Error("projects grid not found");
    }
    const rows = new Set(
      Array.from(grid.children, (child) =>
        Math.round(child.getBoundingClientRect().top),
      ),
    );
    return {
      rows: rows.size,
      widthRatio:
        first!.getBoundingClientRect().width / grid.getBoundingClientRect().width,
    };
  });
}

test.describe("projects", () => {
  test("shows one row of four on desktop and one card on mobile", async ({ page }) => {
    await page.goto("/en");

    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(cards(page)).toHaveCount(4);
    const desktop = await gridMetrics(page);
    expect(desktop.rows).toBe(1);
    expect(desktop.widthRatio).toBeLessThan(0.3);
    await expect(
      page.getByRole("button", { name: "Show more projects" }),
    ).toHaveCount(0);

    await page.setViewportSize({ width: 420, height: 900 });
    await expect(cards(page)).toHaveCount(1);
    const mobile = await gridMetrics(page);
    expect(mobile.rows).toBe(1);
    expect(mobile.widthRatio).toBeGreaterThan(0.95);
  });

  test("stacks the rest of the projects behind the more button on mobile", async ({
    page,
  }) => {
    await page.goto("/en");
    await page.setViewportSize({ width: 420, height: 900 });

    const more = page.getByRole("button", { name: "Show more projects" });
    await more.scrollIntoViewIfNeeded();
    await more.click();

    await expect(cards(page)).toHaveCount(4);
    expect((await gridMetrics(page)).rows).toBe(4);
    await expect(page.getByRole("button", { name: "Show fewer projects" })).toBeVisible();

    await page.getByRole("button", { name: "Show fewer projects" }).click();
    await expect(cards(page)).toHaveCount(1);
  });

  test("the hero call to action scrolls to the section", async ({ page }) => {
    await page.goto("/en");

    await page.getByRole("link", { name: "View Portfolio" }).click();

    await expect.poll(() => page.url()).toContain("#projects");
    // The glide to the anchor takes a moment, so the landing spot is polled.
    await expect
      .poll(async () => (await page.locator("#projects").boundingBox())!.y)
      .toBeLessThan(200);
    const box = await page.locator("#projects").boundingBox();
    expect(box!.y).toBeGreaterThanOrEqual(-1);
  });

  test("lifts the card and paints its border with the accent on hover", async ({
    page,
  }) => {
    await page.goto("/en");

    const card = cards(page).first();
    await card.scrollIntoViewIfNeeded();
    const restBorder = await card.evaluate((el) => getComputedStyle(el).borderTopColor);
    const restLift = await card.evaluate((el) => getComputedStyle(el).translate);
    const restImageScale = await card
      .locator("img")
      .evaluate((el) => getComputedStyle(el).scale);
    expect(restLift).toBe("none");
    expect(restImageScale).toBe("none");
    expect(restBorder).not.toBe("rgb(127, 119, 221)");

    // Tailwind v4 applies translate/scale as their own properties, so the
    // transition list has to name them for the hover effect to animate.
    await expect
      .poll(async () =>
        await card.evaluate((el) => getComputedStyle(el).transitionProperty),
      )
      .toContain("translate");
    await expect
      .poll(async () =>
        await card.locator("img").evaluate((el) => getComputedStyle(el).transitionProperty),
      )
      .toContain("scale");

    await card.hover();
    await expect
      .poll(async () => await card.evaluate((el) => getComputedStyle(el).borderTopColor))
      .toBe("rgb(127, 119, 221)");
    await expect
      .poll(async () => await card.evaluate((el) => getComputedStyle(el).translate))
      .toBe("0px -4px");
    await expect
      .poll(async () =>
        await card.locator("img").evaluate((el) => getComputedStyle(el).scale),
      )
      .not.toBe(restImageScale);
  });

  test("renders screenshots at a 3:2 ratio with descriptive alt text", async ({
    page,
  }) => {
    await page.goto("/en");

    const image = cards(page).first().locator("img");
    await expect(image).toHaveAttribute(
      "alt",
      "Storefront product grid with six items and purple add-to-cart buttons.",
    );
    const box = await image.boundingBox();
    expect(box!.width / box!.height).toBeCloseTo(1.5, 1);
    await expect
      .poll(async () =>
        await image.evaluate((el) => {
          const img = el as HTMLImageElement;
          return img.complete && img.naturalWidth > 0;
        }),
      )
      .toBe(true);
  });

  test("keeps tech tags untranslated while the copy switches to Persian", async ({
    page,
  }) => {
    await page.goto("/fa");

    await expect(cards(page)).toHaveCount(4);
    await expect(
      page.locator("#projects").getByRole("heading", { level: 2 }),
    ).toHaveText("گزیده‌ی پروژه‌ها");
    await expect(cards(page).first().getByText("Next.js")).toBeVisible();
    await expect(cards(page).first().getByText("Stripe")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "نمایش زنده" }).first(),
    ).toHaveAttribute("href", "https://example.com/storefront");
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("does not lift or zoom the card on hover", async ({ page }) => {
      await page.goto("/en");

      const card = cards(page).first();
      await card.scrollIntoViewIfNeeded();
      await card.hover();

      await expect
        .poll(async () => await card.evaluate((el) => getComputedStyle(el).borderTopColor))
        .toBe("rgb(127, 119, 221)");
      expect(await card.evaluate((el) => getComputedStyle(el).translate)).toBe("none");
      expect(
        await card.locator("img").evaluate((el) => getComputedStyle(el).scale),
      ).toBe("none");
    });
  });
});
