import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { ClientListPage } from './ClientListPage';

const queryClient = new QueryClient();

const meta: Meta<typeof ClientListPage> = {
  title: 'Client/Pages/ClientListPage',
  component: ClientListPage,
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

type Story = StoryObj<typeof ClientListPage>;

export const Default: Story = {};
