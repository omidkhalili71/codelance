import { describe, expect, it, vi } from "vitest";

import {
  buildEmailPayload,
  deliverEmail,
  emailConfig,
  isConfigured,
  takeSlot,
  type EmailConfig,
} from "./contact-delivery";

const config: EmailConfig = {
  apiKey: "key-under-test",
  from: "hello.example.com",
  resendUrl: "https://mail.test/emails",
  to: "owner@example.com",
};

describe("emailConfig", () => {
  it("falls back to the sandbox sender and the public endpoint", () => {
    const saved = { ...process.env };
    delete process.env.CONTACT_FROM_EMAIL;
    delete process.env.RESEND_API_URL;

    const built = emailConfig();

    expect(built.from).toBe("onboarding@resend.dev");
    expect(built.resendUrl).toBe("https://api.resend.com/emails");

    process.env = saved;
  });

  it("takes the sender and the recipient from the environment", () => {
    const saved = { ...process.env };
    process.env.CONTACT_FROM_EMAIL = "hello@example.com";
    process.env.CONTACT_TO_EMAIL = "me@example.com";

    expect(emailConfig()).toMatchObject({ from: "hello@example.com", to: "me@example.com" });

    process.env = saved;
  });

  it("is not usable until both the key and the recipient are set", () => {
    expect(isConfigured(config)).toBe(true);
    expect(isConfigured({ ...config, apiKey: "" })).toBe(false);
    expect(isConfigured({ ...config, to: "" })).toBe(false);
  });
});

describe("buildEmailPayload", () => {
  it("replies to the visitor and delivers to the owner", () => {
    const payload = buildEmailPayload(
      {
        email: "visitor@example.com",
        message: "We need a storefront.",
        name: "Dana",
        subject: "Storefront",
      },
      config,
    );

    expect(payload).toEqual({
      from: config.from,
      reply_to: "visitor@example.com",
      subject: "Storefront",
      text: expect.stringContaining("Dana <visitor@example.com>"),
      to: [config.to],
    });
    expect(payload.text).toContain("We need a storefront.");
  });
});

describe("deliverEmail", () => {
  it("posts the payload with the API key as a bearer token", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ id: "e1" }), { status: 200 }));

    const delivered = await deliverEmail(
      { from: "a", reply_to: "b", subject: "c", text: "d", to: ["e"] },
      config,
      fetchMock,
    );

    expect(delivered).toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://mail.test/emails",
      expect.objectContaining({
        body: expect.stringContaining('"reply_to":"b"'),
        method: "POST",
      }),
    );
    expect(fetchMock.mock.calls[0][1].headers).toMatchObject({
      authorization: "Bearer key-under-test",
    });
  });

  it("reports a rejected send instead of throwing", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const delivered = await deliverEmail(
      { from: "a", reply_to: "b", subject: "c", text: "d", to: ["e"] },
      config,
      vi.fn().mockResolvedValue(new Response("quota", { status: 429 })),
    );

    expect(delivered).toBe(false);
    expect(error).toHaveBeenCalledWith(
      "contact form delivery failed",
      429,
      expect.stringContaining("quota"),
    );
    error.mockRestore();
  });
});

describe("takeSlot", () => {
  const windowMs = 60_000;

  it("lets the first messages through and stops after the limit", () => {
    let history: number[] = [];

    for (const stamp of [0, 1_000, 2_000]) {
      const slot = takeSlot(history, stamp, 3, windowMs);
      expect(slot.allowed).toBe(true);
      history = slot.history;
    }

    expect(takeSlot(history, 3_000, 3, windowMs).allowed).toBe(false);
  });

  it("forgets the oldest message once the window has passed", () => {
    const slot = takeSlot([0, 1_000, 2_000], 61_000, 3, windowMs);

    expect(slot).toEqual({ allowed: true, history: [2_000, 61_000] });
  });

  it("keeps a blocked visitor inside the window", () => {
    const slot = takeSlot([0, 1_000, 2_000], 3_000, 3, windowMs);

    expect(slot.allowed).toBe(false);
    expect(slot.history).toHaveLength(3);
  });
});
