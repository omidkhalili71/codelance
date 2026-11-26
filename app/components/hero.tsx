import { useTranslations } from "next-intl";

import { Button } from "../ui-kit/button";
import { CodeCard } from "./code-card";

// Replaced by a contact section anchor once that part of the page exists.
const contactHref = "mailto:omidkhalili7120@gmail.com";

export function Hero() {
  const t = useTranslations("hero");

  return (
    <section className="grid items-center gap-10 py-14 md:grid-cols-2 md:gap-14 lg:py-20">
      <div className="flex flex-col items-start gap-6">
        <h1 className="max-w-[17ch] text-4xl font-bold leading-[1.15] text-headline md:text-5xl">
          {t("title")}
        </h1>
        <p className="max-w-[46ch] text-base leading-7 text-muted md:text-lg md:leading-8">
          {t("subtitle")}
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Button href="#projects">{t("portfolioCta")}</Button>
          <Button href={contactHref} variant="secondary">
            {t("projectCta")}
          </Button>
        </div>
      </div>

      <CodeCard />
    </section>
  );
}
