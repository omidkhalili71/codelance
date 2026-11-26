import { useTranslations } from "next-intl";

import { LinkedinIcon, TelegramIcon, WhatsappIcon } from "../ui-kit/icons";
import { contact } from "./contact-data";
import { ContactForm } from "./contact-form";

export function Contact() {
  const t = useTranslations("contact");

  const profiles = [
    { href: contact.linkedin, icon: LinkedinIcon, label: "LinkedIn" },
    { href: contact.whatsapp, icon: WhatsappIcon, label: "WhatsApp" },
    { href: contact.telegram, icon: TelegramIcon, label: "Telegram" },
  ];

  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(
    t("emailSubject"),
  )}`;

  return (
    <section id="contact" className="scroll-mt-24 py-16 lg:py-24">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-8 rounded-3xl border border-hairline bg-header-surface p-6 md:p-12">
        <div className="flex flex-col items-center gap-4 text-center">
          <h2 className="text-3xl font-bold text-headline md:text-4xl">{t("title")}</h2>
          <p className="max-w-[46ch] leading-7 text-muted">{t("summary")}</p>
        </div>

        <ContactForm />

        <div className="flex flex-col items-center gap-4 border-t border-hairline pt-6 text-sm">
          <a
            className="text-muted underline-offset-4 transition-colors hover:text-accent-strong hover:underline"
            href={mailto}
          >
            {t("emailFallback")}
          </a>
          <ul className="flex flex-wrap items-center justify-center gap-6">
            {profiles.map(({ href, icon: Icon, label }) => (
              <li key={href}>
                <a
                  className="flex items-center gap-2 text-muted underline-offset-4 transition-colors hover:text-accent-strong hover:underline"
                  href={href}
                  rel="noreferrer noopener"
                  target="_blank"
                >
                  <Icon className="size-4" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
