"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";

import { cn } from "../ui-kit/cn";
import { CloseIcon, MenuIcon } from "../ui-kit/icons";
import { navSections } from "./nav-data";

export function SiteNav({ className }: { className?: string }) {
  const t = useTranslations("header");
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  const rootRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // A narrow band across the middle of the viewport decides the current
  // section, so the highlight follows what is being read rather than the scroll.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );

    for (const id of navSections) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape") return;
    setIsOpen(false);
    buttonRef.current?.focus();
  }

  const links: ReactNode = navSections.map((id) => (
    <li key={id}>
      <a
        aria-current={active === id ? "location" : undefined}
        className={cn(
          "block rounded-full px-4 py-2 text-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          active === id ? "bg-surface-hover text-accent-strong" : "text-muted",
        )}
        href={`#${id}`}
        onClick={() => setIsOpen(false)}
      >
        {t(`nav.${id}`)}
      </a>
    </li>
  ));

  return (
    <nav
      ref={rootRef}
      aria-label={t("navigation")}
      className={cn("flex items-center", className)}
      onKeyDown={handleKeyDown}
    >
      <ul className="hidden items-center gap-1 md:flex">{links}</ul>

      <button
        ref={buttonRef}
        aria-controls="nav-panel"
        aria-expanded={isOpen}
        aria-label={isOpen ? t("menu.close") : t("menu.open")}
        className={cn(
          "flex size-9 items-center justify-center rounded-full text-foreground",
          "transition-colors hover:bg-surface-hover focus-visible:outline-2",
          "focus-visible:outline-offset-2 focus-visible:outline-accent md:hidden",
        )}
        onClick={() => setIsOpen((open) => !open)}
        type="button"
      >
        {isOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
      </button>

      {isOpen ? (
        <div
          id="nav-panel"
          className={cn(
            "absolute inset-x-0 top-[calc(100%+8px)] z-50 rounded-3xl border border-hairline",
            "bg-background p-2 shadow-[0_24px_60px_-32px_var(--accent-soft)] md:hidden",
          )}
        >
          <ul className="flex flex-col gap-1">{links}</ul>
        </div>
      ) : null}
    </nav>
  );
}
