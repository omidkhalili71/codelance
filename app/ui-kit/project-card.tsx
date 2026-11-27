import Image from "next/image";
import type { StaticImageData } from "next/image";

export type ProjectCardProps = {
  alt: string;
  image: StaticImageData;
  links: { href: string; label: string }[];
  summary: string;
  tags: string[];
  title: string;
};

export function ProjectCard({ alt, image, links, summary, tags, title }: ProjectCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-hairline bg-header-surface transition-[border-color,box-shadow,translate] motion-safe:duration-300 motion-safe:hover:-translate-y-1 hover:border-accent hover:shadow-[0_24px_60px_-32px_var(--accent-soft)] focus-within:border-accent">
      <div className="relative aspect-3/2 w-full overflow-hidden border-b border-hairline">
        <Image
          src={image}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-base font-bold text-headline">{title}</h3>
        <p className="grow text-sm leading-6 text-muted line-clamp-3">{summary}</p>

        <ul className="flex flex-wrap gap-1.5 pt-1">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-accent-soft px-2 py-0.5 text-xs text-accent-strong"
            >
              {tag}
            </li>
          ))}
        </ul>

        {links.length > 0 ? (
          <div className="flex flex-wrap gap-4 pt-2 text-sm font-semibold">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="underline decoration-accent underline-offset-4 transition-colors hover:text-accent-strong"
              >
                {link.label}
              </a>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
