import type { Meta, StoryObj } from '@storybook/nextjs';
import { TimelineExplorer } from './TimelineExplorer';

const meta: Meta<typeof TimelineExplorer> = {
  title: 'Charts/TimelineExplorer',
  component: TimelineExplorer,
  tags: ['autodocs'],
  argTypes: {
    scrollProgress: {
      control: { type: 'range', min: 0, max: 1, step: 0.05 },
    },
  },
};

export default meta;
type Story = StoryObj<typeof TimelineExplorer>;

export const CompleteTrajectory: Story = {
  args: {
    scrollProgress: 1,
    showCaption: true,
    showInlineDetail: true,
  },
};

export const HalfDrawn: Story = {
  args: {
    scrollProgress: 0.5,
    showCaption: true,
    showInlineDetail: true,
  },
};
