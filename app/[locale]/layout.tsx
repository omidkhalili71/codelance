import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { routing } from "../../i18n/routing";
import { Background } from "../components/background";
import { SiteHeader } from "../components/site-header";
import { cn } from "../ui-kit/cn";
import { Container } from "../ui-kit/container";
import { yekanBakhFaNum } from "../ui-kit/fonts";

import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return { title: t("title"), description: t("description") };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Lets this layout and its pages stay statically rendered.
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      dir={locale === "fa" ? "rtl" : "ltr"}
      className={cn(
        "h-full antialiased",
        locale === "fa" && yekanBakhFaNum.variable,
      )}
    >
      <body className="flex min-h-full flex-col">
        <Background />
        <NextIntlClientProvider>
          <SiteHeader />
          <main className="flex flex-1 flex-col">
            <Container>{children}</Container>
          </main>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
