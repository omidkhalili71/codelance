import type { Meta, StoryObj } from "@storybook/react-vite";

import { Process } from "./process";
import { withLocale } from "../ui-kit/story-shell";

const meta = {
  title: "Components/Process",
  component: Process,
  decorators: [withLocale("en")],
} satisfies Meta<typeof Process>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Persian: Story = {
  decorators: [withLocale("fa")],
};
