import type { Meta, StoryObj } from '@storybook/react';
import React from 'react';
import SettingsPage from './pages/SettingsPage';

const meta: Meta<typeof SettingsPage> = {
  title: 'Pages/Settings',
  component: SettingsPage,
};

export default meta;

type Story = StoryObj<typeof SettingsPage>;

export const Default: Story = {
  args: {},
};
