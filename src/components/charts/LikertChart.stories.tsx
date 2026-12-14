import type { Meta, StoryObj } from '@storybook/nextjs';
import { LikertChart } from './LikertChart';

const meta: Meta<typeof LikertChart> = {
  title: 'Charts/LikertChart',
  component: LikertChart,
  tags: ['autodocs'],
  argTypes: {
    initialSort: {
      control: 'select',
      options: ['original', 'agree'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof LikertChart>;

export const OriginalOrder: Story = {
  args: {
    initialSort: 'original',
    revealed: true,
    showCaption: true,
  },
};

export const SortedByAgreement: Story = {
  args: {
    initialSort: 'agree',
    revealed: true,
    showCaption: true,
  },
};
