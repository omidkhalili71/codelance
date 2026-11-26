"use server";

import { headers } from "next/headers";

import type { FieldErrors } from "../components/contact-form-schema";
import { honeypotField, readContactFields, validateContact } from "../components/contact-form-schema";
import {
  buildEmailPayload,
  deliverEmail,
  emailConfig,
  isConfigured,
  takeSlot,
} from "../lib/contact-delivery";

export type ContactState =
  | { status: "failed" }
  | { status: "idle" }
  | { status: "invalid"; errors: FieldErrors }
  | { status: "limited" }
  | { status: "misconfigured" }
  | { status: "sent" };

/** One process, one map: enough to blunt a scripted form, not a distributed flood. */
const attempts = new Map<string, number[]>();

async function visitorId() {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for");

  return forwarded?.split(",")[0]?.trim() || list.get("x-real-ip") || "local";
}

export async function sendMessage(_previous: ContactState, data: FormData): Promise<ContactState> {
  if (String(data.get(honeypotField) ?? "") !== "") {
    // Tell the bot it worked, so it keeps filling the field.
    return { status: "sent" };
  }

  const visitor = await visitorId();
  const slot = takeSlot(attempts.get(visitor) ?? [], Date.now());
  attempts.set(visitor, slot.history);

  if (!slot.allowed) return { status: "limited" };

  const validation = validateContact(readContactFields(data));
  if (!validation.ok) return { status: "invalid", errors: validation.errors };

  const config = emailConfig();
  if (!isConfigured(config)) return { status: "misconfigured" };

  const delivered = await deliverEmail(buildEmailPayload(validation.values, config), config);

  return delivered ? { status: "sent" } : { status: "failed" };
}
