import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { EnquiryList } from "./pages/EnquiryList";

const queryClient = new QueryClient();

const meta: Meta<typeof EnquiryList> = {
  title: "Pages/Enquiries/EnquiryList",
  component: EnquiryList,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof EnquiryList>;

export const Default: Story = {
  args: {
    onEnquiryClick: () => {},
    onCreateClick: () => {},
  },
};
