import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BookingsListPage } from "./BookingsListPage";

const queryClient = new QueryClient();

const meta: Meta<typeof BookingsListPage> = {
  title: "Features/Bookings/BookingsListPage",
  component: BookingsListPage,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={["/admin/bookings"]}>
          <Story />
        </MemoryRouter>
      </QueryClientProvider>
    ),
  ],
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;

type Story = StoryObj<typeof BookingsListPage>;

export const Default: Story = {};
