import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { PageHeader } from "./PageHeader";
import { Icons } from "../../features/Icons";

const meta: Meta<typeof PageHeader> = {
  title: "Layout/PageHeader",
  component: PageHeader,
};

export default meta;

type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {
  args: {
    title: "Dashboard",
    subtitle: "Monitor performance, pipelines, and follow-ups.",
    eyebrow: "Overview",
    icon: Icons.Dashboard,
    actions: (
      <>
        <button className="flex items-center gap-2 px-3 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:border-primary-200 hover:text-primary-600 transition">
          Action
        </button>
        <button className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary-500 text-white font-medium shadow-md hover:bg-primary-600 transition">
          Primary
        </button>
      </>
    ),
  },
};
