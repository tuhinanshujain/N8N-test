import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { PageShell } from "./PageShell";

const meta: Meta<typeof PageShell> = {
  title: "Layout/PageShell",
  component: PageShell,
};

export default meta;

type Story = StoryObj<typeof PageShell>;

export const Default: Story = {
  args: {
    children: (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        Page content
      </div>
    ),
  },
};
