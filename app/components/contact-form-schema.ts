import { z } from "zod";

export const contactFieldNames = ["name", "email", "subject", "message"] as const;

/** The field only a bot would fill in; real visitors never see it. */
export const honeypotField = "website";

export type ContactField = (typeof contactFieldNames)[number];

export type ContactValues = Record<ContactField, string>;

export const contactLimits = {
  name: { max: 80, min: 2 },
  subject: { max: 120, min: 2 },
  message: { max: 2000, min: 20 },
} as const;

const schema = z.object({
  name: z.string().min(contactLimits.name.min).max(contactLimits.name.max),
  email: z.email(),
  subject: z.string().min(contactLimits.subject.min).max(contactLimits.subject.max),
  message: z.string().min(contactLimits.message.min).max(contactLimits.message.max),
});

/** Keys under `contact.form.errors` in the translation files. */
export type FieldErrorKey = "invalidEmail" | "tooLong" | "tooShort" | "required";

export type FieldError = { key: FieldErrorKey; limit?: number };

export type FieldErrors = Partial<Record<ContactField, FieldError>>;

export type ContactValidation =
  | { ok: true; values: ContactValues }
  | { ok: false; errors: FieldErrors };

export function readContactFields(data: FormData | URLSearchParams): ContactValues {
  const read = (field: ContactField) => {
    const value = data.get(field);
    return typeof value === "string" ? value : "";
  };

  return {
    email: read("email"),
    message: read("message"),
    name: read("name"),
    subject: read("subject"),
  };
}

/**
 * The single source of truth for both the browser and the server: it returns
 * translation keys instead of copy, so the message files stay the only place
 * any visitor-facing text lives.
 */
export function validateContact(fields: ContactValues): ContactValidation {
  const errors: FieldErrors = {};

  for (const field of contactFieldNames) {
    if (fields[field].trim() === "") errors[field] = { key: "required" };
  }

  const result = schema.safeParse(fields);

  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = contactFieldNames.find((name) => name === issue.path[0]);
      // An empty field is already reported as required, so leave it alone.
      if (!field || field in errors) continue;

      if (issue.code === "too_small" && typeof issue.minimum === "number") {
        errors[field] = { key: "tooShort", limit: issue.minimum };
      } else if (issue.code === "too_big" && typeof issue.maximum === "number") {
        errors[field] = { key: "tooLong", limit: issue.maximum };
      } else if (field === "email") {
        errors[field] = { key: "invalidEmail" };
      }
    }
  }

  if (!result.success || Object.keys(errors).length > 0) return { ok: false, errors };

  return { ok: true, values: result.data };
}
