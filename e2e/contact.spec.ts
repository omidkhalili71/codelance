import { expect, test } from "@playwright/test";

function card(page: import("@playwright/test").Page) {
  return page.locator("#contact > div");
}

test.describe("contact", () => {
  test("the hero request button scrolls here", async ({ page }) => {
    await page.goto("/en");

    await page.getByRole("link", { name: "Request a Project" }).click();

    await expect.poll(() => page.url()).toContain("#contact");
    // The glide to the anchor takes a moment, so the landing spot is polled.
    const viewport = page.viewportSize()!;
    await expect
      .poll(async () => (await page.locator("#contact").boundingBox())!.y)
      .toBeLessThan(viewport.height / 2);
    const box = await page.locator("#contact").boundingBox();
    // The last section cannot scroll to the very top: there is nothing below it.
    expect(box!.y).toBeGreaterThanOrEqual(0);
    await expect(
      page.getByRole("heading", { level: 2, name: "Let's build your project" }),
    ).toBeVisible();
  });

  test("opens a mail with the project subject as the fallback", async ({ page }) => {
    await page.goto("/en");

    await expect(
      page.getByRole("link", { name: "Or email me directly" }),
    ).toHaveAttribute(
      "href",
      "mailto:omidkhalili7120@gmail.com?subject=New%20project%20enquiry",
    );
  });

  test("centres the headline and paints the send button with the accent", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/en");

    const box = await card(page).boundingBox();
    const viewport = page.viewportSize()!;
    expect(box!.x).toBeCloseTo(viewport.width - (box!.x + box!.width), 0);
    await expect(card(page).locator("h2")).toHaveCSS("text-align", "center");
    await expect(card(page).getByRole("form")).toHaveCSS("text-align", "start");

    const accent = await page.evaluate(() => {
      const probe = document.createElement("div");
      probe.style.color = "var(--accent)";
      document.body.append(probe);
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    });
    await expect(
      page.getByRole("button", { name: "Send message" }),
    ).toHaveCSS("background-color", accent);
  });

  test("links out to the profiles in a new tab", async ({ page }) => {
    await page.goto("/en");

    for (const [label, href] of [
      ["LinkedIn", "https://www.linkedin.com/in/omid-khalili-a414692b2"],
      ["WhatsApp", "https://wa.me/omid.khalili"],
      ["Telegram", "https://t.me/OmidKhalili71"],
    ] as const) {
      const link = page.locator("#contact").getByRole("link", { name: label });
      await expect(link).toHaveAttribute("href", href);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noreferrer noopener");
    }

    await expect(page.locator("#contact").getByRole("link", { name: "GitHub" })).toHaveCount(0);
  });

  test("translates the copy and the subject", async ({ page }) => {
    await page.goto("/fa");

    await expect(
      page.getByRole("heading", { level: 2, name: "بیایید پروژه‌تان را بسازیم" }),
    ).toBeVisible();
    await expect(
      page.getByText("حداکثر تا یک روز کاری جواب می‌دهم", { exact: false }),
    ).toBeVisible();
    await expect(page.getByRole("form")).toBeVisible();
    await expect(page.getByRole("link", { name: "یا مستقیم ایمیل بزنید" })).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent("درخواست پروژه‌ی جدید")),
    );
  });
});
