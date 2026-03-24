import type { Meta, StoryObj } from '@storybook/react';

import { MetricCardsGrid } from '../src/components/MetricCardsGrid';

type DummyIconProps = { size?: number; className?: string };

const DummyIcon = (_props: DummyIconProps) => null;

const meta: Meta<typeof MetricCardsGrid> = {
  title: 'Components/MetricCardsGrid',
  component: MetricCardsGrid,
  args: {
    items: [
      { label: 'Total Enquiries', value: '124', icon: DummyIcon, accentClass: 'from-orange-500 to-orange-400' },
      { label: 'Confirmed Bookings', value: '45', icon: DummyIcon, accentClass: 'from-green-500 to-emerald-400' },
      { label: 'Total Revenue', value: '$128k', icon: DummyIcon, accentClass: 'from-purple-500 to-indigo-400' },
      { label: 'Pending Actions', value: '12', icon: DummyIcon, accentClass: 'from-amber-500 to-orange-400' },
    ],
  },
};

export default meta;

type Story = StoryObj<typeof MetricCardsGrid>;

export const Default: Story = {};
