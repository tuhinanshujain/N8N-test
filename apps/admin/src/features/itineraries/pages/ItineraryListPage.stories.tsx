import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import ItineraryListPage from "./ItineraryListPage";

const queryClient = new QueryClient();

const meta: Meta<typeof ItineraryListPage> = {
  title: "Itineraries/Pages/ItineraryListPage",
  component: ItineraryListPage,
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

type Story = StoryObj<typeof ItineraryListPage>;

export const Default: Story = {};
