import type { Metadata } from 'next';
import React from 'react';
import { StorybookWorkbench } from '@/components/storybook/StorybookWorkbench';

export const metadata: Metadata = {
  title: 'Storybook – Folio Reusable Components',
  description:
    'Interactive Storybook component workbench showcasing all 16 reusable Folio UI primitives and responsive SVG data visualization components.',
};

export default function StorybookPage() {
  return <StorybookWorkbench />;
}
