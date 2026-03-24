import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import OperationsNewTaskBoard from "./OperationsNewTaskBoard";

const queryClient = new QueryClient();

const meta: Meta<typeof OperationsNewTaskBoard> = {
  title: "OperationsNew/Pages/OperationsNewTaskBoard",
  component: OperationsNewTaskBoard,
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

type Story = StoryObj<typeof OperationsNewTaskBoard>;

export const Default: Story = {};
