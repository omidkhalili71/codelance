import { expect, test } from "@playwright/test";

test.describe("main layout", () => {
  test("header pill is 54px tall with 8px padding and pill ends", async ({ page }) => {
    await page.goto("/en");

    const pill = page.getByRole("banner").locator("> div");

    await expect(pill).toHaveCSS("height", "54px");
    await expect(pill).toHaveCSS("padding", "8px");
    expect(await pill.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius))).toBeGreaterThanOrEqual(27);
    // The header must take its color from the design token, not a literal.
    const headerSurface = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.color = "var(--header-surface)";
      document.body.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    });
    await expect(pill).toHaveCSS("background-color", headerSurface);
  });

  test("header sits 16px below the top and the body uses the background token", async ({ page }) => {
    await page.goto("/en");

    const box = await page.getByRole("banner").locator("> div").boundingBox();
    expect(box?.y).toBe(16);
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(17, 17, 20)");
  });

  test("stays pinned with a blurred backdrop while the page scrolls", async ({ page }) => {
    await page.goto("/en");

    const header = page.getByRole("banner");
    await expect(header).toHaveCSS("position", "sticky");
    await expect(header).toHaveCSS("backdrop-filter", /blur/);

    await page.evaluate(() => document.querySelector("#contact")?.scrollIntoView());
    const box = await header.boundingBox();
    expect(box?.y).toBe(0);

    // scroll-margin-top keeps the heading clear of the pinned header.
    const heading = await page.locator("#contact h2").boundingBox();
    expect(heading?.y).toBeGreaterThan(box!.height);
  });

  test("logo renders at the inline start of the pill", async ({ page }) => {
    await page.goto("/en");

    const logo = page.getByRole("img", { name: "Codelance" });
    await expect(logo).toBeVisible();

    const logoBox = await logo.boundingBox();
    const pillBox = await page.getByRole("banner").locator("> div").boundingBox();
    expect(logoBox?.height).toBeCloseTo(28, 0);
    // 8px pill padding + 16px inline-start margin on the logo.
    expect(logoBox?.x).toBeCloseTo(pillBox!.x + 24, 0);
  });
});

test.describe("mobile shell", () => {
  test("keeps an 8px gutter from both screen edges", async ({ page }) => {
    await page.goto("/fa");
    await page.setViewportSize({ width: 390, height: 844 });

    const gutters = await page.evaluate(() => {
      const shell = document.querySelector("main > div");
      const card = document.querySelector("#projects article");
      if (!shell || !card) {
        throw new Error("shell or card not found");
      }
      const { paddingLeft, paddingRight } = getComputedStyle(shell);
      return {
        cardLeft: card.getBoundingClientRect().left,
        cardRight: window.innerWidth - card.getBoundingClientRect().right,
        paddingLeft,
        paddingRight,
      };
    });

    expect(gutters.paddingLeft).toBe("8px");
    expect(gutters.paddingRight).toBe("8px");
    expect(gutters.cardLeft).toBe(8);
    expect(gutters.cardRight).toBe(8);
  });
});

test.describe("shell width", () => {
  test.use({ viewport: { width: 1600, height: 900 } });

  test("caps header and main at 1440px, centered", async ({ page }) => {
    await page.goto("/en");

    const pill = page.getByRole("banner").locator("> div");
    await expect(pill).toHaveCSS("max-width", "1440px");
    const pillBox = await pill.boundingBox();
    expect(pillBox?.width).toBe(1440);
    expect(pillBox?.x).toBe(80);

    const main = page.getByRole("main").locator("> div");
    await expect(main).toHaveCSS("max-width", "1440px");
    const mainBox = await main.boundingBox();
    expect(mainBox?.width).toBe(1440);
  });
});
