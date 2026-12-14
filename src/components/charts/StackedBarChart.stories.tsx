import type { Meta, StoryObj } from '@storybook/nextjs';
import { StackedBarChart } from './StackedBarChart';

const meta: Meta<typeof StackedBarChart> = {
  title: 'Charts/StackedBarChart',
  component: StackedBarChart,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof StackedBarChart>;

export const DefaultBreakdown: Story = {
  args: {
    revealed: true,
    showCaption: true,
  },
};
