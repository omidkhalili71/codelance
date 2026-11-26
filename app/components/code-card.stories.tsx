import type { Meta, StoryObj } from "@storybook/react-vite";

import { CodeCard } from "./code-card";

const meta = {
  title: "Components/CodeCard",
  component: CodeCard,
  decorators: [
    (Story) => (
      <div className="max-w-2xl bg-background p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CodeCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};
