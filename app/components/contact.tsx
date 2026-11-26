import { useTranslations } from "next-intl";

import { Button } from "../ui-kit/button";
import { GithubIcon, LinkedinIcon } from "../ui-kit/icons";
import { contact } from "./contact-data";

export function Contact() {
  const t = useTranslations("contact");

  const profiles = [
    { href: contact.github, icon: GithubIcon, label: "GitHub" },
    { href: contact.linkedin, icon: LinkedinIcon, label: "LinkedIn" },
  ];

  const mailto = `mailto:${contact.email}?subject=${encodeURIComponent(
    t("emailSubject"),
  )}`;

  return (
    <section id="contact" className="scroll-mt-24 py-16 lg:py-24">
      <div className="mx-auto flex max-w-[640px] flex-col items-center gap-5 rounded-3xl border border-hairline bg-header-surface p-8 text-center md:p-12">
        <h2 className="text-3xl font-bold text-headline md:text-4xl">{t("title")}</h2>
        <p className="max-w-[46ch] leading-7 text-muted">{t("summary")}</p>
        <Button className="mt-1" href={mailto}>
          {t("emailCta")}
        </Button>
        <ul className="flex flex-wrap items-center justify-center gap-6 pt-1 text-sm">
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
    </section>
  );
}
