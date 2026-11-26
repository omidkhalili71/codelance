import Image from "next/image";
import { useTranslations } from "next-intl";

import photo from "../assets/about/omid.png";
import { GithubIcon, LinkedinIcon } from "../ui-kit/icons";
import { aboutStack } from "./about-data";
import { contact } from "./contact-data";

const paragraphs = ["p1", "p2", "p3"] as const;

const profiles = [
  { href: contact.github, icon: GithubIcon, label: "GitHub" },
  { href: contact.linkedin, icon: LinkedinIcon, label: "LinkedIn" },
];

export function About() {
  const t = useTranslations("about");

  return (
    <section id="about" className="scroll-mt-24 py-16 lg:py-24">
      <header className="flex flex-col gap-3 pb-10">
        <h2 className="text-3xl font-bold text-headline md:text-4xl">{t("title")}</h2>
      </header>

      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-14">
        <div className="relative aspect-4/5 w-full max-w-80 overflow-hidden rounded-3xl border border-hairline shadow-[0_24px_60px_-32px_var(--accent-soft)] lg:max-w-none">
          <Image
            alt={t("photoAlt")}
            className="object-cover"
            fill
            sizes="(min-width: 1024px) 340px, 80vw"
            src={photo}
          />
        </div>

        <div className="flex flex-col gap-6">
          {paragraphs.map((key) => (
            <p className="leading-8 text-foreground/85" key={key}>
              {t(key)}
            </p>
          ))}

          <div className="flex flex-col gap-3 pt-2">
            <h3 className="text-sm font-semibold text-muted">{t("stackLabel")}</h3>
            <ul className="flex flex-wrap gap-2">
              {aboutStack.map((name) => (
                <li
                  className="rounded-full border border-accent-soft px-3 py-1 text-xs text-accent-strong"
                  key={name}
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>

          <ul className="flex flex-wrap items-center gap-6 pt-1 text-sm">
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
