import type { Meta, StoryObj } from '@storybook/nextjs';
import { UnitMatrixChart } from './UnitMatrixChart';

const meta: Meta<typeof UnitMatrixChart> = {
  title: 'Charts/UnitMatrixChart',
  component: UnitMatrixChart,
  tags: ['autodocs'],
  argTypes: {
    initialMode: {
      control: 'select',
      options: ['all', 'region', 'assetSize', 'role'],
    },
    highlightRegion: {
      control: 'select',
      options: [null, 'Europe', 'Asia-Pacific', 'Americas', 'Middle East & Africa'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof UnitMatrixChart>;

export const AllRecords: Story = {
  args: {
    initialMode: 'all',
    revealed: true,
    showCaption: true,
  },
};

export const GroupedByRegion: Story = {
  args: {
    initialMode: 'region',
    highlightRegion: 'Europe',
    revealed: true,
    showCaption: true,
  },
};

export const GroupedByTier: Story = {
  args: {
    initialMode: 'assetSize',
    revealed: true,
    showCaption: true,
  },
};
