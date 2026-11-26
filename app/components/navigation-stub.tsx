import { forwardRef, type AnchorHTMLAttributes } from "react";

/**
 * Test-only replacement for i18n/navigation: the real hooks require the Next.js
 * App Router context, which does not exist in jsdom.
 */

export function usePathname() {
  return "/";
}

export function getPathname({ locale }: { locale?: string } = {}) {
  return locale ? `/${locale}` : "/";
}

type StubLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  locale?: string;
};

export const Link = forwardRef<HTMLAnchorElement, StubLinkProps>(function StubLink(
  { href, locale, ...rest },
  ref,
) {
  const path = href === "/" ? "" : href;
  return <a ref={ref} href={locale ? `/${locale}${path}` : href} {...rest} />;
});

export function useRouter() {
  return {
    push: () => {},
    replace: () => {},
    prefetch: () => {},
    refresh: () => {},
  };
}

export function redirect(): never {
  throw new Error("redirect is not implemented in the navigation stub");
}
