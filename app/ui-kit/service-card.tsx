import type { ComponentType } from "react";

export type ServiceCardProps = {
  description: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
};

export function ServiceCard({ description, icon: Icon, title }: ServiceCardProps) {
  return (
    <article className="flex flex-col gap-4 rounded-3xl border border-hairline bg-header-surface p-5 transition-colors hover:border-accent">
      <span className="flex size-11 items-center justify-center rounded-2xl border border-accent-soft bg-accent/10 text-accent-strong">
        <Icon className="size-5" />
      </span>
      <div className="flex flex-col gap-2">
        <h3 className="text-lg font-bold text-headline">{title}</h3>
        <p className="text-sm leading-6 text-muted">{description}</p>
      </div>
    </article>
  );
}
