import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Dashboard } from "./Dashboard";

const meta: Meta<typeof Dashboard> = {
  title: "Pages/Dashboard",
  component: Dashboard,
};

export default meta;

type Story = StoryObj<typeof Dashboard>;

export const Default: Story = {
  args: {},
};
