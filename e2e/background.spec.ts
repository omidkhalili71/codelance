import { expect, test } from "@playwright/test";

function layers(page: import("@playwright/test").Page) {
  return {
    grid: page.locator(".grid-lines"),
    spotlight: page.locator(".grid-spotlight"),
    wrapper: page.locator(".grid-lines").locator(".."),
  };
}

// Reads the alpha channel from either "rgba(r, g, b, a)" or "oklab(l a b / a)".
async function alphaOf(page: import("@playwright/test").Page, cssVar: string) {
  return page.evaluate((name) => {
    const probe = document.createElement("div");
    probe.style.backgroundColor = `var(${name})`;
    document.body.append(probe);
    const { backgroundColor } = getComputedStyle(probe);
    probe.remove();
    const match = backgroundColor.match(/(?:\/\s*|,\s*)([\d.]+)(%?)\s*\)/);
    if (!match) {
      throw new Error(`${name} resolved to ${backgroundColor}, which has no alpha channel`);
    }
    return match[2] ? Number(match[1]) / 100 : Number(match[1]);
  }, cssVar);
}

test.describe("background", () => {
  test("sits behind the content and ignores the pointer", async ({ page }) => {
    await page.goto("/en");

    const { wrapper, grid } = layers(page);
    await expect(wrapper).toHaveCSS("pointer-events", "none");
    await expect(wrapper).toHaveCSS("z-index", "-10");
    await expect(wrapper).toHaveCSS("position", "fixed");

    expect(await grid.evaluate((el) => el.getBoundingClientRect().width)).toBe(
      await page.evaluate(() => window.innerWidth),
    );

    // The headline, not the grid, owns the point under the text.
    const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
    const hit = await page.evaluate(
      ([x, y]) => document.elementFromPoint(x, y)?.className ?? "",
      [heading!.x + 10, heading!.y + 10],
    );
    expect(hit).not.toContain("grid-");
  });

  test("draws both layers from the accent at grid-sized intervals", async ({
    page,
  }) => {
    await page.goto("/en");

    const { grid, spotlight } = layers(page);
    // Two stacked linear-gradients, one per axis, tiled at the token size.
    await expect(grid).toHaveCSS("background-size", "64px 64px, 64px 64px");
    await expect(spotlight).toHaveCSS("background-size", "64px 64px, 64px 64px");
    expect(await grid.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain(
      "linear-gradient",
    );
    expect(await spotlight.evaluate((el) => getComputedStyle(el).maskImage)).toContain(
      "radial-gradient",
    );

    // Faint enough to read over, strong enough to see inside the spotlight.
    const faint = await alphaOf(page, "--grid-line");
    expect(faint).toBeGreaterThan(0);
    expect(faint).toBeLessThan(0.1);
    const strong = await alphaOf(page, "--grid-line-strong");
    expect(strong).toBeGreaterThan(0.1);
    expect(strong).toBeLessThan(1);
  });

  test("moves the spotlight with the pointer", async ({ page }) => {
    await page.goto("/en");

    const { spotlight } = layers(page);
    await expect(spotlight).toHaveCSS("opacity", "0");

    // Keep nudging the pointer until the effect has attached its listener.
    await expect
      .poll(async () => {
        await page.mouse.move(320, 420);
        return await spotlight.evaluate((el) => getComputedStyle(el).opacity);
      })
      .toBe("1");
    await expect
      .poll(async () =>
        await spotlight.evaluate((el) => el.style.getPropertyValue("--x")),
      )
      .toBe("320px");

    await page.mouse.move(900, 150);
    await expect
      .poll(async () =>
        await spotlight.evaluate((el) => el.style.getPropertyValue("--y")),
      )
      .toBe("150px");
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("never reveals the spotlight", async ({ page }) => {
      await page.goto("/en");

      await page.mouse.move(400, 400);

      const { spotlight } = layers(page);
      await expect(spotlight).toHaveCSS("opacity", "0");
      expect(
        await spotlight.evaluate((el) => el.style.getPropertyValue("--x")),
      ).toBe("");
    });
  });

  test.describe("touch device", () => {
    // Emulating a touch primary pointer is what flips (hover: none) in Chrome.
    test.use({ hasTouch: true, isMobile: true, viewport: { height: 844, width: 390 } });

    test("skips the spotlight layer entirely", async ({ page }) => {
      await page.goto("/en");

      await expect(layers(page).spotlight).toBeHidden();
      await expect(layers(page).grid).toBeVisible();
    });
  });
});
