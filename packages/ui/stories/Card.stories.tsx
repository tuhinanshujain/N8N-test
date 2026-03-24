import type { Meta, StoryObj } from '@storybook/react';

import { Card } from '../src/components/Card';

const meta: Meta<typeof Card> = {
  title: 'Components/Card',
  component: Card,
  args: {
    className: 'tv-font-sans',
    children: (
      <div style={{ padding: 16 }}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Card title</div>
        <div style={{ color: '#6b7280' }}>This is a reusable card container.</div>
      </div>
    ),
  },
};

export default meta;

type Story = StoryObj<typeof Card>;

export const Default: Story = {};
