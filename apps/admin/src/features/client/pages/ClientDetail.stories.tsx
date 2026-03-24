import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ClientDetail from './ClientDetail';

const queryClient = new QueryClient();

const meta: Meta<typeof ClientDetail> = {
  title: 'Client/Pages/ClientDetail',
  component: ClientDetail,
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/admin/clients/CL-10201']}>
        <QueryClientProvider client={queryClient}>
          <Routes>
            <Route path="/admin/clients/:clientId" element={<Story />} />
          </Routes>
        </QueryClientProvider>
      </MemoryRouter>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof ClientDetail>;

export const Default: Story = {};
