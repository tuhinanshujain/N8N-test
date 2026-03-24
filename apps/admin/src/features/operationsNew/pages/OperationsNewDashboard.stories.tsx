import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import OperationsNewDashboard from "./OperationsNewDashboard";

const queryClient = new QueryClient();

const meta: Meta<typeof OperationsNewDashboard> = {
  title: "OperationsNew/Pages/OperationsNewDashboard",
  component: OperationsNewDashboard,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <QueryClientProvider client={queryClient}>
          <Story />
        </QueryClientProvider>
      </MemoryRouter>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof OperationsNewDashboard>;

export const Default: Story = {};
