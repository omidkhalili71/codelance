"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

import { Link, usePathname } from "../../i18n/navigation";
import { routing } from "../../i18n/routing";
import { cn } from "../ui-kit/cn";

type LocaleSwitcherProps = {
  className?: string;
};

export function LocaleSwitcher({ className }: LocaleSwitcherProps) {
  const t = useTranslations("header");
  const locale = useLocale();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const focusItemOnOpenRef = useRef(false);

  const activeIndex = routing.locales.findIndex((code) => code === locale);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !focusItemOnOpenRef.current) return;
    focusItemOnOpenRef.current = false;
    itemRefs.current[activeIndex]?.focus();
  }, [activeIndex, isOpen]);

  function focusItem(index: number) {
    const count = routing.locales.length;
    itemRefs.current.at(((index % count) + count) % count)?.focus();
  }

  function focusedIndex() {
    const index = itemRefs.current.findIndex(
      (node) => node === document.activeElement,
    );
    return index === -1 ? activeIndex : index;
  }

  function handleButtonKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      focusItemOnOpenRef.current = true;
      setIsOpen(true);
    }
    if (event.key === "Escape") setIsOpen(false);
  }

  function handleMenuKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        focusItem(focusedIndex() + 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        focusItem(focusedIndex() - 1);
        break;
      case "Home":
        event.preventDefault();
        focusItem(0);
        break;
      case "End":
        event.preventDefault();
        focusItem(routing.locales.length - 1);
        break;
      case "Escape":
        setIsOpen(false);
        buttonRef.current?.focus();
        break;
      case "Tab":
        setIsOpen(false);
        break;
    }
  }

  return (
    <div ref={rootRef} className={cn("relative me-4", className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="locale-menu"
        onClick={() => setIsOpen((open) => !open)}
        onKeyDown={handleButtonKeyDown}
        className="flex h-9 items-center gap-2 rounded-full px-2.5 text-sm text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <span className="sr-only">{t("language")}</span>
        <GlobeIcon />
        <span>{locale}</span>
      </button>

      {isOpen ? (
        <ul
          id="locale-menu"
          role="menu"
          aria-label={t("language")}
          onKeyDown={handleMenuKeyDown}
          className="absolute end-0 top-[calc(100%+6px)] z-50 flex min-w-32 flex-col gap-1 rounded-2xl border border-hairline bg-background p-2"
        >
          {routing.locales.map((code, index) => {
            const isActive = index === activeIndex;
            return (
              <li key={code} role="none">
                <Link
                  href={pathname}
                  locale={code}
                  role="menuitem"
                  tabIndex={-1}
                  aria-current={isActive ? "true" : undefined}
                  ref={(node) => {
                    itemRefs.current[index] = node;
                  }}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm text-foreground hover:bg-surface-hover",
                    isActive && "bg-surface-hover font-semibold",
                  )}
                >
                  <span>{code}</span>
                  {isActive ? (
                    <span aria-hidden className="size-1.5 rounded-full bg-foreground" />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function GlobeIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      className="size-5"
    >
      <circle cx="12" cy="12" r="9" />
      <ellipse cx="12" cy="12" rx="4" ry="9" />
      <path d="M3.4 9h17.2M3.4 15h17.2" />
    </svg>
  );
}
