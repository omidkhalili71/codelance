import type { AnchorHTMLAttributes } from "react";

import { cn } from "./cn";

type ButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: "primary" | "secondary";
};

const variants = {
  primary: "bg-accent text-background hover:bg-accent-strong",
  secondary: "border border-hairline bg-header-surface text-foreground hover:bg-surface-hover",
};

/** Shared by the anchor button and the form submit, so both look identical. */
export function buttonClass(className?: string, variant: keyof typeof variants = "primary") {
  return cn(
    "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60",
    variants[variant],
    className,
  );
}

export function Button({ className, variant = "primary", ...rest }: ButtonProps) {
  return <a {...rest} className={buttonClass(className, variant)} />;
}
