import { useTranslations } from "next-intl";

import { ServiceCard } from "../ui-kit/service-card";
import { services } from "./services-data";

export function Services() {
  const t = useTranslations("services");

  return (
    <section id="services" className="scroll-mt-24 py-16 lg:py-24">
      <header className="flex flex-col gap-3 pb-10">
        <h2 className="text-3xl font-bold text-headline md:text-4xl">{t("title")}</h2>
        <p className="max-w-[56ch] text-muted">{t("subtitle")}</p>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {services.map(({ icon, slug }) => (
          <ServiceCard
            key={slug}
            description={t(`${slug}.description`)}
            icon={icon}
            title={t(`${slug}.title`)}
          />
        ))}
      </div>
    </section>
  );
}
