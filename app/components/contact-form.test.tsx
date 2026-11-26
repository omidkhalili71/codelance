import { fireEvent, render, screen } from "@testing-library/react";
import type { RenderResult } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { beforeEach, describe, expect, it, vi } from "vitest";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { ContactForm } from "./contact-form";
import { honeypotField } from "./contact-form-schema";

const sendMessage = vi.hoisted(() => vi.fn());

vi.mock("../actions/send-message", () => ({
  sendMessage: (...args: unknown[]) => sendMessage(...args),
}));

const labels = enMessages.contact.form;

const fields = [
  ["name", labels.nameLabel],
  ["email", labels.emailLabel],
  ["subject", labels.subjectLabel],
  ["message", labels.messageLabel],
] as const;

function renderForm(locale: "en" | "fa" = "en"): RenderResult {
  const messages = locale === "en" ? enMessages : faMessages;
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ContactForm />
    </NextIntlClientProvider>,
  );
}

const form = () => screen.getByRole("form");
const field = (label: string) => screen.getByLabelText(label);

function fillValid() {
  fireEvent.change(field(labels.nameLabel), { target: { value: "Dana" } });
  fireEvent.change(field(labels.emailLabel), { target: { value: "dana@example.com" } });
  fireEvent.change(field(labels.subjectLabel), { target: { value: "Storefront" } });
  fireEvent.change(field(labels.messageLabel), {
    target: { value: "We need a storefront with a fast checkout." },
  });
}

describe("ContactForm", () => {
  beforeEach(() => {
    sendMessage.mockReset().mockResolvedValue({ status: "idle" });
  });

  it("asks for the four things a first message needs", () => {
    renderForm();

    for (const [, label] of fields) {
      expect(field(label)).toBeTruthy();
    }
    expect(screen.getByRole("button", { name: labels.submit })).toBeTruthy();
  });

  it("keeps the honeypot out of the page but inside the form", () => {
    renderForm();

    const trap = document.querySelector(`[name="${honeypotField}"]`);

    expect(trap).toBeTruthy();
    expect(trap?.closest("div")?.className).toContain("hidden");
    expect(trap?.getAttribute("tabindex")).toBe("-1");
  });

  it("lists what is missing before anything leaves the browser", () => {
    renderForm();

    fireEvent.submit(form());

    expect(sendMessage).not.toHaveBeenCalled();
    for (const [, label] of fields) {
      expect(field(label).getAttribute("aria-invalid")).toBe("true");
    }
    expect(screen.getAllByText(labels.errors.required)).toHaveLength(4);
  });

  it("counts the characters the visitor still owes, in their own numerals", () => {
    renderForm("fa");

    fireEvent.change(field(faMessages.contact.form.messageLabel), {
      target: { value: "too short" },
    });
    fireEvent.submit(form());

    expect(screen.getByText("حداقل ۲۰ کاراکتر بنویسید")).toBeTruthy();
  });

  it("clears a complaint as soon as the field is edited", () => {
    renderForm();

    fireEvent.submit(form());
    expect(screen.getAllByRole("alert")).toHaveLength(4);

    fireEvent.input(field(labels.nameLabel), { target: { value: "Dana" } });

    expect(screen.getAllByRole("alert")).toHaveLength(3);
  });

  it("shows what the server rejected when the browser let it through", async () => {
    renderForm();
    fillValid();
    sendMessage.mockResolvedValue({ errors: { email: { key: "invalidEmail" } }, status: "invalid" });

    fireEvent.submit(form());

    expect(await screen.findByText(labels.errors.invalidEmail)).toBeTruthy();
  });

  it("confirms the send and empties the fields", async () => {
    renderForm();
    fillValid();
    sendMessage.mockResolvedValue({ status: "sent" });

    fireEvent.submit(form());

    expect(await screen.findByText(labels.success)).toBeTruthy();
    expect((field(labels.nameLabel) as HTMLInputElement).value).toBe("");
  });

  it("warns a visitor who has sent too many messages", async () => {
    renderForm();
    fillValid();
    sendMessage.mockResolvedValue({ status: "limited" });

    fireEvent.submit(form());

    expect(await screen.findByText(labels.limited)).toBeTruthy();
  });

  it("offers the direct address when delivery is not wired up", async () => {
    renderForm();
    fillValid();
    sendMessage.mockResolvedValue({ status: "misconfigured" });

    fireEvent.submit(form());

    expect(await screen.findByText(labels.misconfigured)).toBeTruthy();
  });
});
