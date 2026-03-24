import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import TravelKitBuilderPage from "./TravelKitBuilderPage";

const queryClient = new QueryClient();

const meta: Meta<typeof TravelKitBuilderPage> = {
  title: "OperationsNew/Pages/TravelKitBuilderPage",
  component: TravelKitBuilderPage,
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

type Story = StoryObj<typeof TravelKitBuilderPage>;

export const Default: Story = {};
