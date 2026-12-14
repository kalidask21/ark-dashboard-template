import type { Meta, StoryObj } from '@storybook/nextjs';
import { ScatterRegressionChart } from './ScatterRegressionChart';

const meta: Meta<typeof ScatterRegressionChart> = {
  title: 'Charts/ScatterRegressionChart',
  component: ScatterRegressionChart,
  tags: ['autodocs'],
  argTypes: {
    initialMinScore: {
      control: { type: 'range', min: 0, max: 90, step: 5 },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ScatterRegressionChart>;

export const AllObservations: Story = {
  args: {
    initialMinScore: 0,
    initialShowTrend: true,
    showInlineReadout: true,
    showCaption: true,
    useServerRegression: false,
  },
};

export const HighReadinessSubset: Story = {
  args: {
    initialMinScore: 50,
    initialShowTrend: true,
    showInlineReadout: true,
    showCaption: true,
    useServerRegression: false,
  },
};
