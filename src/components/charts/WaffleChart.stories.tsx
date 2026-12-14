import type { Meta, StoryObj } from '@storybook/nextjs';
import { WaffleChart } from './WaffleChart';

const meta: Meta<typeof WaffleChart> = {
  title: 'Charts/WaffleChart',
  component: WaffleChart,
  tags: ['autodocs'],
  argTypes: {
    initialSegment: {
      control: 'select',
      options: ['All', 'Small', 'Mid-market', 'Enterprise'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof WaffleChart>;

export const AllSegments: Story = {
  args: {
    initialSegment: 'All',
    showCaption: true,
  },
};

export const EnterpriseCoverage: Story = {
  args: {
    initialSegment: 'Enterprise',
    showCaption: true,
  },
};
