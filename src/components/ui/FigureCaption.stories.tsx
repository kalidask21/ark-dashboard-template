import type { Meta, StoryObj } from '@storybook/nextjs';
import { FigureCaption } from './FigureCaption';

const meta: Meta<typeof FigureCaption> = {
  title: 'UI/FigureCaption',
  component: FigureCaption,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof FigureCaption>;

export const Collapsed: Story = {
  args: {
    fig: 'FIG. 01',
    caption: 'Sample editorial caption paired with an expandable accessible HTML data table.',
    source: 'Source: Folio sample dataset, n = 412',
    columns: [
      { label: 'Region', num: false },
      { label: 'Records (n)', num: true },
      { label: 'Share (%)', num: true },
    ],
    rows: [
      ['Europe', '148', '35.9 %'],
      ['Asia-Pacific', '121', '29.4 %'],
      ['Americas', '87', '21.1 %'],
      ['Middle East & Africa', '56', '13.6 %'],
    ],
    defaultExpanded: false,
  },
};

export const ExpandedTable: Story = {
  args: {
    ...Collapsed.args,
    defaultExpanded: true,
  },
};
