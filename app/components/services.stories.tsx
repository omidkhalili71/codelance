import type { Meta, StoryObj } from "@storybook/react-vite";

import { Services } from "./services";
import { withLocale } from "../ui-kit/story-shell";

const meta = {
  title: "Components/Services",
  component: Services,
  decorators: [withLocale("en")],
} satisfies Meta<typeof Services>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Persian: Story = {
  decorators: [withLocale("fa")],
};
