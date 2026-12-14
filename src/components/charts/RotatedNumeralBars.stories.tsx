import type { Meta, StoryObj } from '@storybook/nextjs';
import { FOLIO_DATA } from '@/data/folioData';
import { RotatedNumeralBars } from './RotatedNumeralBars';

const meta: Meta<typeof RotatedNumeralBars> = {
  title: 'Charts/RotatedNumeralBars',
  component: RotatedNumeralBars,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof RotatedNumeralBars>;

export const RegionalKpiTargets: Story = {
  args: {
    labels: FOLIO_DATA.riskLimits.labels,
    values: FOLIO_DATA.riskLimits.regions.Global.values,
    colors: FOLIO_DATA.riskLimits.colors,
    onColors: ['var(--on-violet)', 'var(--on-vermilion)', 'var(--on-magenta)'],
    maxVal: FOLIO_DATA.riskLimits.maxAll,
    compact: false,
    revealed: true,
  },
};

export const CompactOutlook: Story = {
  args: {
    labels: FOLIO_DATA.outlookBars.labels,
    values: FOLIO_DATA.outlookBars.values,
    colors: FOLIO_DATA.outlookBars.colors,
    onColors: ['var(--on-vermilion)', 'var(--on-violet)', 'var(--on-magenta)'],
    maxVal: FOLIO_DATA.outlookBars.maxAll,
    compact: true,
    revealed: true,
  },
};
