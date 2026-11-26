import type { ContactValues } from "../components/contact-form-schema";

const DEFAULT_ENDPOINT = "https://api.resend.com/emails";
const DEFAULT_SENDER = "onboarding@resend.dev";

export type EmailConfig = {
  apiKey: string;
  from: string;
  resendUrl: string;
  to: string;
};

export type EmailPayload = {
  from: string;
  reply_to: string;
  subject: string;
  text: string;
  to: string[];
};

/**
 * Sender and recipient both come from the environment so the form can move to
 * a verified domain without touching this file.
 */
export function emailConfig(): EmailConfig {
  return {
    apiKey: process.env.RESEND_API_KEY ?? "",
    from: process.env.CONTACT_FROM_EMAIL || DEFAULT_SENDER,
    resendUrl: process.env.RESEND_API_URL || DEFAULT_ENDPOINT,
    to: process.env.CONTACT_TO_EMAIL ?? "",
  };
}

export function isConfigured(config: EmailConfig) {
  return config.apiKey !== "" && config.to !== "";
}

export function buildEmailPayload(values: ContactValues, config: EmailConfig): EmailPayload {
  return {
    from: config.from,
    // The visitor stays the reply target, so the answer lands in their inbox.
    reply_to: values.email,
    subject: values.subject,
    text: `${values.name} <${values.email}>\n\n${values.message}\n`,
    to: [config.to],
  };
}

export async function deliverEmail(
  payload: EmailPayload,
  config: EmailConfig,
  request: typeof fetch = fetch,
) {
  const response = await request(config.resendUrl, {
    method: "POST",
    headers: {
      authorization: `Bearer ${config.apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    console.error("contact form delivery failed", response.status, (await response.text()).slice(0, 200));
  }

  return response.ok;
}

export const rateLimit = {
  limit: Number(process.env.CONTACT_RATE_LIMIT ?? "") || 3,
  windowMs: 15 * 60 * 1000,
};

/**
 * Sliding window over the timestamps already recorded for one visitor. Kept
 * pure so the arithmetic is testable without a running server.
 */
export function takeSlot(
  history: number[],
  now: number,
  limit = rateLimit.limit,
  windowMs = rateLimit.windowMs,
) {
  const recent = history.filter((stamp) => now - stamp < windowMs);

  return recent.length >= limit
    ? { allowed: false, history: recent }
    : { allowed: true, history: [...recent, now] };
}
