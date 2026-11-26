import { expect, test } from "@playwright/test";

import { codeLines } from "../app/components/code-sample";

const fullCodeLength = codeLines.reduce(
  (total, line) => total + line.reduce((sum, token) => sum + token.text.length, 0),
  0,
);

function codeArea(page: import("@playwright/test").Page) {
  return page.locator("pre[aria-hidden]");
}

test.describe("hero", () => {
  test("keeps the headline at the inline start in Persian", async ({ page }) => {
    await page.goto("/fa");

    const headline = await page.getByRole("heading", { level: 1 }).boundingBox();
    const code = await codeArea(page).boundingBox();

    expect(headline!.x).toBeGreaterThan(code!.x);
  });

  test("mirrors the hero for English", async ({ page }) => {
    await page.goto("/en");

    const headline = await page.getByRole("heading", { level: 1 }).boundingBox();
    const code = await codeArea(page).boundingBox();

    expect(headline!.x).toBeLessThan(code!.x);
  });

  test("paints the primary call to action with the accent token", async ({ page }) => {
    await page.goto("/en");

    const accent = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.color = "var(--accent)";
      document.body.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    });
    expect(accent).toBe("rgb(127, 119, 221)");

    await expect(
      page.getByRole("link", { name: "View Portfolio" }),
    ).toHaveCSS("background-color", accent);
  });

  test("links the calls to action to the projects anchor and to email", async ({
    page,
  }) => {
    await page.goto("/en");

    await expect(page.getByRole("link", { name: "View Portfolio" })).toHaveAttribute(
      "href",
      "#projects",
    );
    await expect(page.getByRole("link", { name: "Request a Project" })).toHaveAttribute(
      "href",
      "mailto:omidkhalili7120@gmail.com",
    );
  });

  test("types the code out and keeps the card height stable", async ({ page }) => {
    await page.goto("/en");

    const code = codeArea(page);
    const earlyLength = (await code.textContent())?.length ?? 0;
    const earlyHeight = (await code.boundingBox())?.height;
    expect(earlyLength).toBeLessThan(fullCodeLength);

    await expect
      .poll(async () => (await code.textContent())?.length ?? 0, { timeout: 20000 })
      .toBe(fullCodeLength);

    const lateHeight = (await code.boundingBox())?.height;
    expect(lateHeight).toBe(earlyHeight);
  });

  test.describe("reduced motion", () => {
    test.use({ reducedMotion: "reduce" });

    test("shows the finished code without typing", async ({ page }) => {
      await page.goto("/en");

      const code = codeArea(page);
      await expect.poll(async () => (await code.textContent())?.length ?? 0).toBe(
        fullCodeLength,
      );
    });
  });
});
