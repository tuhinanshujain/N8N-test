import type { Meta, StoryObj } from '@storybook/react';

import { StatsGrid } from '../src/components/StatsGrid';

type DummyIconProps = { size?: number; className?: string };

const DummyIcon = (_props: DummyIconProps) => null;

const meta: Meta<typeof StatsGrid> = {
  title: 'Components/StatsGrid',
  component: StatsGrid,
  args: {
    items: [
      { label: 'Total Clients', value: '128', icon: DummyIcon, colorClass: 'bg-primary-500' },
      { label: 'Active Clients', value: '94', icon: DummyIcon, colorClass: 'bg-green-500' },
      { label: 'Upcoming Trips', value: '24', icon: DummyIcon, colorClass: 'bg-blue-500' },
      { label: 'High Value', value: '18', icon: DummyIcon, colorClass: 'bg-amber-500' },
    ],
  },
};

export default meta;

type Story = StoryObj<typeof StatsGrid>;

export const Default: Story = {};
