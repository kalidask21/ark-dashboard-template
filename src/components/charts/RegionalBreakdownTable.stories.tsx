import type { Meta, StoryObj } from '@storybook/nextjs';
import { RegionalBreakdownTable } from './RegionalBreakdownTable';

const meta: Meta<typeof RegionalBreakdownTable> = {
  title: 'Charts/RegionalBreakdownTable',
  component: RegionalBreakdownTable,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof RegionalBreakdownTable>;

export const Default: Story = {
  args: {
    showCaption: true,
  },
};
