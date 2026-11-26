import { useId } from "react";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

import { cn } from "./cn";

const control =
  "w-full rounded-xl border bg-background/60 px-4 py-3 text-foreground transition-colors placeholder:text-muted focus:outline-none focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent-soft";

type LabelProps = {
  /** The translated label; empty error means the field is in a valid state. */
  error?: string;
  label: string;
};

function FieldShell({
  children,
  error,
  errorId,
  htmlFor,
  label,
}: {
  children: ReactNode;
  error?: string;
  errorId: string;
  htmlFor: string;
  label: string;
}) {
  return (
    <div className="flex flex-col gap-2 text-start">
      <label className="text-sm font-medium text-foreground" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-sm text-danger" id={errorId} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  className,
  error,
  label,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & LabelProps) {
  const id = useId();

  return (
    <FieldShell error={error} errorId={`${id}-error`} htmlFor={id} label={label}>
      <input
        {...rest}
        aria-invalid={error ? true : undefined}
        className={cn(control, error ? "border-danger" : "border-hairline", className)}
        id={id}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  className,
  error,
  label,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & LabelProps) {
  const id = useId();

  return (
    <FieldShell error={error} errorId={`${id}-error`} htmlFor={id} label={label}>
      <textarea
        {...rest}
        aria-invalid={error ? true : undefined}
        className={cn(control, "min-h-40 resize-y", error ? "border-danger" : "border-hairline", className)}
        id={id}
      />
    </FieldShell>
  );
}
