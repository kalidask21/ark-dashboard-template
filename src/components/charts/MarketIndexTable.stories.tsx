import type { Meta, StoryObj } from '@storybook/nextjs';
import { MarketIndexTable } from './MarketIndexTable';

const meta: Meta<typeof MarketIndexTable> = {
  title: 'Charts/MarketIndexTable',
  component: MarketIndexTable,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof MarketIndexTable>;

export const FullIndex: Story = {
  args: {
    useServerActions: false,
  },
};
