import type { ComponentType } from "react";

import { FrameIcon, GaugeIcon, LanguagesIcon, WindowIcon } from "../ui-kit/icons";

export type ServiceSlug = "bilingual" | "designToCode" | "performance" | "websites";

export type Service = {
  icon: ComponentType<{ className?: string }>;
  slug: ServiceSlug;
};

export const services: Service[] = [
  { slug: "websites", icon: WindowIcon },
  { slug: "designToCode", icon: FrameIcon },
  { slug: "performance", icon: GaugeIcon },
  { slug: "bilingual", icon: LanguagesIcon },
];
