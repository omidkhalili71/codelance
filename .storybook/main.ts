import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { StorybookConfig } from "@storybook/nextjs-vite";

const configDir = dirname(fileURLToPath(import.meta.url));

const config: StorybookConfig = {
  stories: ["../app/**/*.mdx", "../app/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
  ],
  framework: "@storybook/nextjs-vite",
  staticDirs: ["../public"],
  viteFinal(storybookConfig) {
    // Stories render outside the Next.js router, so the locale-aware
    // navigation hooks must resolve to the stub used by the unit tests.
    return {
      ...storybookConfig,
      resolve: {
        ...storybookConfig.resolve,
        alias: {
          ...storybookConfig.resolve?.alias,
          "../../i18n/navigation": resolve(
            configDir,
            "../app/components/navigation-stub",
          ),
        },
      },
    };
  },
};

export default config;
