import type { Meta, StoryObj } from "@storybook/react-vite";

import { Projects } from "./projects";
import { withLocale } from "../ui-kit/story-shell";

const meta = {
  title: "Components/Projects",
  component: Projects,
  decorators: [withLocale("en")],
} satisfies Meta<typeof Projects>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Persian: Story = {
  decorators: [withLocale("fa")],
};
