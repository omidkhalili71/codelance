import type { Metadata } from "next";

import { SiteHeader } from "./components/site-header";
import { Container } from "./ui-kit/container";

import "./globals.css";

export const metadata: Metadata = {
  title: "Codelance",
  description: "Codelance — front-end developer",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <SiteHeader />
        <main className="flex flex-1 flex-col">
          <Container>{children}</Container>
        </main>
      </body>
    </html>
  );
}
