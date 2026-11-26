import { Container } from "../ui-kit/container";
import { Logo } from "../ui-kit/logo";

export function SiteHeader() {
  return (
    <header className="w-full pt-4">
      <Container className="flex h-13.5 items-center rounded-full bg-header-surface p-2">
        <Logo />
      </Container>
    </header>
  );
}
