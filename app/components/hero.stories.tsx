import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentType } from "react";
import { NextIntlClientProvider } from "next-intl";

import enMessages from "../../messages/en.json";
import faMessages from "../../messages/fa.json";
import { Hero } from "./hero";

const messages = { en: enMessages, fa: faMessages };

function withLocale(locale: "en" | "fa") {
  return function WithLocale(Story: ComponentType) {
    return (
      <div dir={locale === "fa" ? "rtl" : "ltr"} className="bg-background">
        <div className="mx-auto max-w-shell px-6">
          <NextIntlClientProvider locale={locale} messages={messages[locale]}>
            <Story />
          </NextIntlClientProvider>
        </div>
      </div>
    );
  };
}

const meta = {
  title: "Components/Hero",
  component: Hero,
  decorators: [withLocale("en")],
} satisfies Meta<typeof Hero>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Persian: Story = {
  decorators: [withLocale("fa")],
};
