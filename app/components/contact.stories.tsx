import type { Meta, StoryObj } from "@storybook/react-vite";

import { Contact } from "./contact";
import { withLocale } from "../ui-kit/story-shell";

const meta = {
  title: "Components/Contact",
  component: Contact,
  decorators: [withLocale("en")],
} satisfies Meta<typeof Contact>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Persian: Story = {
  decorators: [withLocale("fa")],
};
