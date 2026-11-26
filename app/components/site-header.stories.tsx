import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentType } from "react";
import { NextIntlClientProvider } from "next-intl";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { SiteHeader } from "./site-header";

const messages = { en: enMessages, fa: faMessages };

type Locale = keyof typeof messages;

function withLocale(locale: Locale) {
  return function WithLocale(Story: ComponentType) {
    return (
      <div
        dir={locale === "fa" ? "rtl" : "ltr"}
        className="min-h-52 bg-background"
      >
        <NextIntlClientProvider locale={locale} messages={messages[locale]}>
          <Story />
        </NextIntlClientProvider>
      </div>
    );
  };
}

const meta = {
  title: "Components/SiteHeader",
  component: SiteHeader,
  decorators: [withLocale("en")],
} satisfies Meta<typeof SiteHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Persian: Story = {
  decorators: [withLocale("fa")],
};
