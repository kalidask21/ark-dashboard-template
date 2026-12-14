import type { Meta, StoryObj } from '@storybook/nextjs';
import { Logotype } from './Logotype';

const meta: Meta<typeof Logotype> = {
  title: 'UI/Logotype',
  component: Logotype,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['hero', 'band', 'footer'],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Logotype>;

export const Hero: Story = {
  args: {
    variant: 'hero',
    brand: 'folio',
    title: 'Data Visualization',
    year: 'Template',
  },
};

export const Footer: Story = {
  args: {
    variant: 'footer',
    brand: 'folio',
    title: 'Data Visualization',
    year: 'Template',
  },
};

export const BandOnHeader: Story = {
  args: {
    variant: 'band',
    brand: 'folio',
    title: 'Data Visualization',
    year: '2026',
  },
  render: (args) => (
    <div style={{ background: 'var(--band)', padding: '12px 16px', display: 'inline-block' }}>
      <Logotype {...args} />
    </div>
  ),
};
