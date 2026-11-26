import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ContactValues } from "../components/contact-form-schema";

const headersMock = vi.hoisted(() => vi.fn());

vi.mock("next/headers", () => ({ headers: headersMock }));

const valid: ContactValues = {
  email: "visitor@example.com",
  message: "We need a storefront with a fast checkout.",
  name: "Dana",
  subject: "Storefront",
};

function formData(values: Partial<ContactValues> & { website?: string }) {
  const data = new FormData();
  for (const [field, value] of Object.entries(values)) data.set(field, value ?? "");
  return data;
}

async function loadAction(env: Record<string, string> = {}) {
  vi.resetModules();
  Object.assign(process.env, {
    CONTACT_FROM_EMAIL: "hello.example.com",
    CONTACT_RATE_LIMIT: "3",
    CONTACT_TO_EMAIL: "owner@example.com",
    RESEND_API_KEY: "test-key",
    RESEND_API_URL: "https://mail.test/emails",
    ...env,
  });
  headersMock.mockResolvedValue(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }));

  const action = await import("./send-message");
  return action.sendMessage;
}

describe("sendMessage", () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it("sends the brief with the visitor as the reply target", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ id: "e1" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const sendMessage = await loadAction();
    const result = await sendMessage({ status: "idle" }, formData(valid));

    expect(result).toEqual({ status: "sent" });
    expect(JSON.parse(String(fetchMock.mock.calls[0][1].body))).toEqual({
      from: "hello.example.com",
      reply_to: valid.email,
      subject: valid.subject,
      text: expect.stringContaining(valid.message),
      to: ["owner@example.com"],
    });
  });

  it("counts a bot that filled the honeypot as satisfied, without sending", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const sendMessage = await loadAction();
    const result = await sendMessage(
      { status: "idle" },
      formData({ ...valid, website: "http://spam.example" }),
    );

    expect(result).toEqual({ status: "sent" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stops the fourth message from one visitor", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const sendMessage = await loadAction();
    const results = [];
    for (let attempt = 0; attempt < 4; attempt += 1) {
      results.push(await sendMessage({ status: "idle" }, formData(valid)));
    }

    expect(results.slice(0, 3)).toEqual([
      { status: "sent" },
      { status: "sent" },
      { status: "sent" },
    ]);
    expect(results[3]).toEqual({ status: "limited" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("separates visitors by address", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const sendMessage = await loadAction();
    headersMock.mockResolvedValueOnce(new Headers({ "x-forwarded-for": "198.51.100.4" }));
    await sendMessage({ status: "idle" }, formData(valid));
    await sendMessage({ status: "idle" }, formData(valid));
    headersMock.mockResolvedValueOnce(new Headers({ "x-forwarded-for": "203.0.113.9" }));
    const other = await sendMessage({ status: "idle" }, formData(valid));

    expect(other).toEqual({ status: "sent" });
  });

  it("answers a junk submission with the same field errors the browser shows", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const sendMessage = await loadAction();
    const result = await sendMessage(
      { status: "idle" },
      formData({ email: "nope", message: "short", name: "", subject: "ok" }),
    );

    expect(result).toEqual({
      status: "invalid",
      errors: {
        email: { key: "invalidEmail" },
        message: { key: "tooShort", limit: 20 },
        name: { key: "required" },
      },
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("says delivery is not configured rather than pretending it worked", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const sendMessage = await loadAction({ CONTACT_TO_EMAIL: "" });
    const result = await sendMessage({ status: "idle" }, formData(valid));

    expect(result).toEqual({ status: "misconfigured" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("reports a delivery the service refused", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("bad key", { status: 403 })));
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    const sendMessage = await loadAction();
    const result = await sendMessage({ status: "idle" }, formData(valid));

    expect(result).toEqual({ status: "failed" });
    error.mockRestore();
  });
});
