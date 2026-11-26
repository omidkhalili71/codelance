import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

type Mail = {
  from: string;
  reply_to: string;
  subject: string;
  text: string;
  to: string[];
};

function mails(): Mail[] {
  return readFileSync(join(process.cwd(), "test-results", "mock-mail.jsonl"), "utf8")
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line) as Mail);
}

function mailWith(subject: string) {
  return mails().find((mail) => mail.subject === subject);
}

async function fillBrief(page: import("@playwright/test").Page, token: string) {
  await page.getByLabel("Name").fill("Dana");
  await page.getByLabel("Email").fill("dana@example.com");
  await page.getByLabel("Subject").fill(`Storefront ${token}`);
  await page.getByLabel("Message").fill(`We need a storefront (${token}) with a fast checkout.`);
}

test.describe("contact form", () => {
  test("lists every missing field before anything is sent", async ({ page }) => {
    await page.goto("/en");

    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("Please fill this in")).toHaveCount(4);
    await expect(page.getByText("Thanks — your message is on its way")).toBeHidden();
  });

  test("rejects an address that cannot be replied to", async ({ page }) => {
    await page.goto("/en");

    await page.getByLabel("Email").fill("dana at example");
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("That email address doesn't look right")).toBeVisible();
  });

  test("counts the characters still owed in Persian numerals", async ({ page }) => {
    await page.goto("/fa");

    await page.getByLabel("پیام").fill("too short");
    await page.getByRole("button", { name: "ارسال پیام" }).click();

    await expect(page.getByText("حداقل ۲۰ کاراکتر بنویسید")).toBeVisible();
  });

  test("sends a complete brief and keeps the visitor in their language", async ({ page }) => {
    const token = `fa-${Date.now()}`;
    await page.goto("/fa");

    await page.getByLabel("نام").fill("Dana");
    await page.getByLabel("ایمیل").fill("dana@example.com");
    await page.getByLabel("موضوع").fill(`فروشگاه ${token}`);
    await page.getByLabel("پیام").fill(`به یک فروشگاه با پرداخت سریع نیاز داریم (${token}).`);
    await page.getByRole("button", { name: "ارسال پیام" }).click();

    await expect(page.getByText("سپاس — پیام شما ارسال شد")).toBeVisible();
    await expect.poll(() => page.url()).toContain("/fa");
    await expect
      .poll(() => mails().some((mail) => mail.subject === `فروشگاه ${token}`))
      .toBe(true);
  });

  test("delivers to the owner with the visitor as the reply target", async ({ page }) => {
    const token = `payload-${Date.now()}`;
    await page.goto("/en");

    await fillBrief(page, token);
    await page.getByRole("button", { name: "Send message" }).click();

    await expect(page.getByText("Thanks — your message is on its way")).toBeVisible();
    await expect
      .poll(() => mailWith(`Storefront ${token}`), { message: "the mock never received the mail" })
      .toBeTruthy();

    expect(mailWith(`Storefront ${token}`)).toMatchObject({
      from: "onboarding@resend.dev",
      reply_to: "dana@example.com",
      subject: `Storefront ${token}`,
      to: ["e2e-inbox@example.test"],
    });
    expect(mailWith(`Storefront ${token}`)!.text).toContain("We need a storefront");
  });

  test("keeps the honeypot invisible and its messages out of the inbox", async ({ page }) => {
    const token = `bot-${Date.now()}`;
    await page.goto("/en");

    await fillBrief(page, token);
    await expect(page.locator('[name="website"]')).toBeHidden();
    await page.evaluate(() => {
      const trap = document.querySelector('[name="website"]') as HTMLInputElement;
      trap.value = "http://spam.example";
    });
    await page.getByRole("button", { name: "Send message" }).click();

    // The bot is told it worked, so it does not try a different form.
    await expect(page.getByText("Thanks — your message is on its way")).toBeVisible();
    expect(mailWith(`Storefront ${token}`)).toBeUndefined();
  });

});
