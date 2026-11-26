import type { Meta, StoryObj } from "@storybook/react-vite";

import { About } from "./about";
import { withLocale } from "../ui-kit/story-shell";

const meta = {
  title: "Components/About",
  component: About,
  decorators: [withLocale("en")],
} satisfies Meta<typeof About>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Persian: Story = {
  decorators: [withLocale("fa")],
};
