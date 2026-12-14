import React, { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs';
import { SegmentedControl } from './SegmentedControl';

const meta: Meta<typeof SegmentedControl> = {
  title: 'UI/SegmentedControl',
  component: SegmentedControl,
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof SegmentedControl>;

export const InteractiveRegions: Story = {
  render: () => {
    const [value, setValue] = useState('Global');
    return (
      <SegmentedControl
        ariaLabel="Filter by region"
        value={value}
        onChange={setValue}
        options={[
          { value: 'Global', label: 'Global' },
          { value: 'Europe', label: 'Europe' },
          { value: 'Asia-Pacific', label: 'Asia-Pacific' },
          { value: 'Americas', label: 'Americas' },
        ]}
      />
    );
  },
};

export const BinaryViewMode: Story = {
  render: () => {
    const [value, setValue] = useState('abs');
    return (
      <SegmentedControl
        ariaLabel="Display mode"
        value={value}
        onChange={setValue}
        options={[
          { value: 'abs', label: 'Absolute' },
          { value: 'share', label: 'Share of total' },
        ]}
      />
    );
  },
};
