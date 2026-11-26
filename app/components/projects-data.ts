import type { StaticImageData } from "next/image";

import booking from "../assets/projects/booking.png";
import dashboard from "../assets/projects/dashboard.png";
import designSystem from "../assets/projects/design-system.png";
import storefront from "../assets/projects/storefront.png";

export type ProjectSlug = "booking" | "dashboard" | "designSystem" | "storefront";

export type Project = {
  image: StaticImageData;
  /** Library names stay untranslated; every sentence lives in the messages. */
  slug: ProjectSlug;
  source?: string;
  live?: string;
  tags: string[];
};

// Placeholder copy and links: replace with the real projects when writing them up.
export const projects: Project[] = [
  {
    slug: "storefront",
    image: storefront,
    tags: ["Next.js", "TypeScript", "Tailwind", "Stripe"],
    live: "https://example.com/storefront",
    source: "https://example.com/storefront.source",
  },
  {
    slug: "dashboard",
    image: dashboard,
    tags: ["React", "TypeScript", "TanStack Table", "D3"],
    source: "https://example.com/dashboard.source",
  },
  {
    slug: "booking",
    image: booking,
    tags: ["Next.js", "next-intl", "Playwright"],
    live: "https://example.com/booking",
  },
  {
    slug: "designSystem",
    image: designSystem,
    tags: ["Storybook", "Tailwind", "Radix UI"],
  },
];
