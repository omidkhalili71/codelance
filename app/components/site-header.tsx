import { Container } from "../ui-kit/container";
import { Logo } from "../ui-kit/logo";
import { LocaleSwitcher } from "./locale-switcher";
import { SiteNav } from "./site-nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 w-full bg-background/70 pt-4 backdrop-blur-md">
      <Container className="relative flex h-13.5 items-center justify-between rounded-full bg-header-surface p-2">
        <Logo className="me-auto md:me-0" />
        <SiteNav className="order-3 md:order-2" />
        <LocaleSwitcher className="order-2 md:order-3" />
      </Container>
    </header>
  );
}
