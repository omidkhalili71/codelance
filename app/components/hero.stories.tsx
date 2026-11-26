import type { Meta, StoryObj } from "@storybook/react-vite";

import { Hero } from "./hero";
import { withLocale } from "../ui-kit/story-shell";

const meta = {
  title: "Components/Hero",
  component: Hero,
  decorators: [withLocale("en")],
} satisfies Meta<typeof Hero>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Persian: Story = {
  decorators: [withLocale("fa")],
};
