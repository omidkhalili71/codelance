"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { sendMessage, type ContactState } from "../actions/send-message";
import { buttonClass } from "../ui-kit/button";
import { TextAreaField, TextField } from "../ui-kit/field";
import {
  contactLimits,
  honeypotField,
  readContactFields,
  validateContact,
  type ContactField,
  type FieldError,
  type FieldErrors,
} from "./contact-form-schema";

type MessageKey = "failed" | "limited" | "misconfigured" | "success";

const statusKeys: Partial<Record<ContactState["status"], MessageKey>> = {
  failed: "failed",
  limited: "limited",
  misconfigured: "misconfigured",
  sent: "success",
};

/** An error the visitor has since edited is no longer worth repeating. */
function visibleErrors(errors: FieldErrors, edited: ContactField[]): FieldErrors {
  return Object.fromEntries(
    Object.entries(errors).filter(([field]) => !edited.includes(field as ContactField)),
  ) as FieldErrors;
}

export function ContactForm() {
  const locale = useLocale();
  const t = useTranslations("contact.form");
  const [state, formAction, isPending] = useActionState<ContactState, FormData>(
    sendMessage,
    { status: "idle" },
  );
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});
  const [edited, setEdited] = useState<ContactField[]>([]);
  const formRef = useRef<HTMLFormElement>(null);

  // Emptied fields are a DOM change, so the reset belongs in an effect.
  useEffect(() => {
    if (state.status === "sent") formRef.current?.reset();
  }, [state]);

  const errors = visibleErrors(
    { ...clientErrors, ...(state.status === "invalid" ? state.errors : {}) },
    edited,
  );

  const describe = (error: FieldError) =>
    error.limit === undefined
      ? t(`errors.${error.key}`)
      : t(`errors.${error.key}`, {
          count: new Intl.NumberFormat(locale).format(error.limit),
        });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const validation = validateContact(readContactFields(new FormData(event.currentTarget)));
    setEdited([]);

    if (validation.ok) {
      setClientErrors({});
      return;
    }

    // The same schema runs again on the server, so this only saves a round trip.
    event.preventDefault();
    setClientErrors(validation.errors);
  }

  function handleInput(event: FormEvent<HTMLFormElement>) {
    const field = (event.target as HTMLInputElement).name as ContactField;
    if (field in errors) setEdited((previous) => [...previous, field]);
  }

  const status = statusKeys[state.status];

  return (
    <form
      action={formAction}
      aria-label={t("formLabel")}
      className="flex w-full flex-col gap-5 text-start"
      noValidate
      onInput={handleInput}
      onSubmit={handleSubmit}
      ref={formRef}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          autoComplete="name"
          error={errors.name ? describe(errors.name) : undefined}
          label={t("nameLabel")}
          maxLength={contactLimits.name.max}
          name="name"
          placeholder={t("namePlaceholder")}
          required
        />
        <TextField
          autoComplete="email"
          error={errors.email ? describe(errors.email) : undefined}
          label={t("emailLabel")}
          name="email"
          placeholder={t("emailPlaceholder")}
          required
          type="email"
        />
      </div>

      <TextField
        error={errors.subject ? describe(errors.subject) : undefined}
        label={t("subjectLabel")}
        maxLength={contactLimits.subject.max}
        name="subject"
        placeholder={t("subjectPlaceholder")}
        required
      />

      <TextAreaField
        error={errors.message ? describe(errors.message) : undefined}
        label={t("messageLabel")}
        maxLength={contactLimits.message.max}
        name="message"
        placeholder={t("messagePlaceholder")}
        required
        rows={6}
      />

      {/* Bots fill every field they find; visitors never see this one. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="contact-website">Website</label>
        <input autoComplete="off" id="contact-website" name={honeypotField} tabIndex={-1} type="text" />
      </div>

      <div className="flex flex-col items-start gap-3 pt-1 sm:flex-row sm:items-center">
        <button className={buttonClass()} disabled={isPending} type="submit">
          {isPending ? t("sending") : t("submit")}
        </button>
        <p aria-live="polite" className="text-sm text-muted">
          {status ? t(status) : ""}
        </p>
      </div>
    </form>
  );
}
