import type { Meta, StoryObj } from '@storybook/nextjs';
import { ExposureHeatmap } from './ExposureHeatmap';

const meta: Meta<typeof ExposureHeatmap> = {
  title: 'Charts/ExposureHeatmap',
  component: ExposureHeatmap,
  tags: ['autodocs'],
  argTypes: {
    initialThreshold: {
      control: { type: 'range', min: 0, max: 90, step: 5 },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ExposureHeatmap>;

export const AllCellsHighlighted: Story = {
  args: {
    initialThreshold: 0,
    showCaption: true,
  },
};

export const HighIntensityOnly: Story = {
  args: {
    initialThreshold: 45,
    showCaption: true,
  },
};
