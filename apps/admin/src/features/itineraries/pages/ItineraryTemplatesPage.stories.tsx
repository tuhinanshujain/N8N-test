import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { MemoryRouter } from "react-router-dom";
import ItineraryTemplatesPage from "./ItineraryTemplatesPage";

const meta: Meta<typeof ItineraryTemplatesPage> = {
  title: "Itineraries/Pages/ItineraryTemplatesPage",
  component: ItineraryTemplatesPage,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof ItineraryTemplatesPage>;

export const Default: Story = {};
