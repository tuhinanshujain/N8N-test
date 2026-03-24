import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import OperationsQueuePage from "./OperationsQueuePage";

const queryClient = new QueryClient();

const meta: Meta<typeof OperationsQueuePage> = {
  title: "OperationsNew/Pages/OperationsQueuePage",
  component: OperationsQueuePage,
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

type Story = StoryObj<typeof OperationsQueuePage>;

export const Default: Story = {};
