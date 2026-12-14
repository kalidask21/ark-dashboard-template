import type { Meta, StoryObj } from '@storybook/nextjs';
import { DumbbellChart } from './DumbbellChart';

const meta: Meta<typeof DumbbellChart> = {
  title: 'Charts/DumbbellChart',
  component: DumbbellChart,
  tags: ['autodocs'],
  argTypes: {
    initialSort: {
      control: 'select',
      options: ['y2026', 'delta', 'y2024'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof DumbbellChart>;

export const SortedBy2026: Story = {
  args: {
    initialSort: 'y2026',
    revealed: true,
    showCaption: true,
  },
};

export const SortedByChange: Story = {
  args: {
    initialSort: 'delta',
    revealed: true,
    showCaption: true,
  },
};
