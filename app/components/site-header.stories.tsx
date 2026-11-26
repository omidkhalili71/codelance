import type { Meta, StoryObj } from "@storybook/react-vite";

import { SiteHeader } from "./site-header";

const meta = {
  title: "Components/SiteHeader",
  component: SiteHeader,
  decorators: [
    (Story) => (
      <div className="min-h-52 bg-background">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SiteHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
