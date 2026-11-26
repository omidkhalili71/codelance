import { Container } from "../ui-kit/container";
import { LocaleSwitcher } from "./locale-switcher";
import { Logo } from "../ui-kit/logo";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 w-full bg-background/70 pt-4 backdrop-blur-md">
      <Container className="flex h-13.5 items-center justify-between rounded-full bg-header-surface p-2">
        <Logo />
        <LocaleSwitcher />
      </Container>
    </header>
  );
}
