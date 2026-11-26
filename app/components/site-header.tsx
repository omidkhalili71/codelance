import { Container } from "../ui-kit/container";
import { LocaleSwitcher } from "./locale-switcher";
import { Logo } from "../ui-kit/logo";

export function SiteHeader() {
  return (
    <header className="w-full pt-4">
      <Container className="flex h-13.5 items-center justify-between rounded-full bg-header-surface p-2">
        <Logo />
        <LocaleSwitcher />
      </Container>
    </header>
  );
}
