import { useLocale, useTranslations } from "next-intl";

import { processSteps } from "./process-data";

export function Process() {
  const t = useTranslations("process");
  const locale = useLocale();

  return (
    <section id="process" className="scroll-mt-24 py-16 lg:py-24">
      <header className="flex flex-col gap-3 pb-10">
        <h2 className="text-3xl font-bold text-headline md:text-4xl">{t("title")}</h2>
        <p className="max-w-[56ch] text-muted">{t("subtitle")}</p>
      </header>

      <ol className="grid gap-8 md:grid-cols-4 md:gap-6">
        {processSteps.map((slug, index) => {
          const isLast = index === processSteps.length - 1;
          return (
            <li key={slug} className="relative flex items-start gap-5 md:block">
              {!isLast ? (
                // Vertical rail on mobile, horizontal between markers from md up.
                <span
                  aria-hidden
                  className="absolute start-5 top-10 -bottom-8 w-px bg-hairline md:top-5 md:bottom-auto md:start-[3rem] md:-end-6 md:h-px md:w-auto"
                />
              ) : null}
              <span className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-accent-soft bg-accent/10 text-sm font-bold text-accent-strong md:mb-5">
                {new Intl.NumberFormat(locale).format(index + 1)}
              </span>
              <div className="flex flex-col gap-2">
                <h3 className="text-lg font-bold text-headline">{t(`${slug}.title`)}</h3>
                <p className="text-sm leading-6 text-muted">{t(`${slug}.description`)}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
