import { describe, expect, it } from "vitest";

import {
  contactLimits,
  readContactFields,
  validateContact,
  type ContactValues,
} from "./contact-form-schema";

const valid: ContactValues = {
  email: "visitor@example.com",
  message: "We need a storefront with a fast checkout.",
  name: "Dana",
  subject: "Storefront",
};

function errorsOf(fields: Partial<ContactValues>) {
  const result = validateContact({ ...valid, ...fields });
  if (result.ok) throw new Error("expected the fields to be rejected");
  return result.errors;
}

describe("validateContact", () => {
  it("accepts a complete brief", () => {
    const result = validateContact(valid);

    expect(result).toEqual({ ok: true, values: valid });
  });

  it("asks for every empty field", () => {
    const errors = validateContact({
      email: "",
      message: "",
      name: "",
      subject: "",
    });

    if (errors.ok) throw new Error("expected the empty form to be rejected");

    expect(errors.errors).toEqual({
      email: { key: "required" },
      message: { key: "required" },
      name: { key: "required" },
      subject: { key: "required" },
    });
  });

  it("reports the shortest accepted length for the visitor", () => {
    expect(errorsOf({ message: "too short" }).message).toEqual({
      key: "tooShort",
      limit: contactLimits.message.min,
    });
    expect(errorsOf({ name: "D" }).name).toEqual({ key: "tooShort", limit: contactLimits.name.min });
  });

  it("reports the longest accepted length", () => {
    expect(errorsOf({ subject: "s".repeat(contactLimits.subject.max + 1) }).subject).toEqual({
      key: "tooLong",
      limit: contactLimits.subject.max,
    });
  });

  it("rejects a malformed address without touching the other fields", () => {
    expect(errorsOf({ email: "not-an-email" }).email).toEqual({ key: "invalidEmail" });
    expect(errorsOf({ email: "not-an-email" }).name).toBeUndefined();
  });

  it("reads the fields out of form data, leaving unknown ones alone", () => {
    const data = new FormData();
    data.set("name", "Dana");
    data.set("website", "http://spam.example");

    expect(readContactFields(data)).toEqual({
      email: "",
      message: "",
      name: "Dana",
      subject: "",
    });
  });
});
