import { NextIntlClientProvider } from "next-intl";
import type { ComponentType } from "react";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { Container } from "./container";

const messages = { en: enMessages, fa: faMessages };

/** Renders a story inside the real page shell so spacing matches production. */
export function withLocale(locale: "en" | "fa") {
  return function LocaleStoryShell(Story: ComponentType) {
    return (
      <div dir={locale === "fa" ? "rtl" : "ltr"} className="bg-background">
        <Container>
          <NextIntlClientProvider locale={locale} messages={messages[locale]}>
            <Story />
          </NextIntlClientProvider>
        </Container>
      </div>
    );
  };
}
