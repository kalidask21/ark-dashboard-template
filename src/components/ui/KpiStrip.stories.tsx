import type { Meta, StoryObj } from '@storybook/nextjs';
import { KpiStrip } from './KpiStrip';

const meta: Meta<typeof KpiStrip> = {
  title: 'UI/KpiStrip',
  component: KpiStrip,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof KpiStrip>;

export const HeadlineMetrics: Story = {
  args: {
    revealed: true,
    items: [
      { value: 412, decimals: 0, ariaLabel: '412', caption: 'sample records rendered live' },
      { value: 64, decimals: 0, ariaLabel: '64', caption: 'global markets indexed' },
      {
        value: 1.84,
        decimals: 2,
        prefix: '$',
        suffix: 'tn',
        ariaLabel: '$1.84tn',
        caption: 'sample multi-year benchmark volume',
      },
      {
        value: 14.1,
        decimals: 1,
        suffix: '%',
        ariaLabel: '14.1%',
        caption: 'headline adoption rate (baseline: 9.6 %)',
        delta: '↑ 4.5 pp',
      },
    ],
  },
};
