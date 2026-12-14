import type { Meta, StoryObj } from '@storybook/nextjs';
import { ScrollytellingColumns } from './ScrollytellingColumns';

const meta: Meta<typeof ScrollytellingColumns> = {
  title: 'Charts/ScrollytellingColumns',
  component: ScrollytellingColumns,
  tags: ['autodocs'],
  argTypes: {
    stepHighlight: {
      control: 'select',
      options: [0, 1, 2],
    },
    initialMode: {
      control: 'select',
      options: ['abs', 'share'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof ScrollytellingColumns>;

export const FullComposition: Story = {
  args: {
    stepHighlight: 2,
    initialMode: 'abs',
    revealed: true,
    showCaption: true,
  },
};

export const StepOneFocus: Story = {
  args: {
    stepHighlight: 0,
    initialMode: 'abs',
    revealed: true,
    showCaption: true,
  },
};

export const ShareMode: Story = {
  args: {
    stepHighlight: 2,
    initialMode: 'share',
    revealed: true,
    showCaption: true,
  },
};
