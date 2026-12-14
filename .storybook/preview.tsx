import React from 'react';
import type { Preview } from '@storybook/nextjs';
import '../src/app/globals.css';
import { TooltipProvider } from '../src/components/providers/TooltipProvider';
import { ThemeProvider } from '../src/components/providers/ThemeProvider';
import { THEMES } from '../src/data/folioData';
import type { ThemeId } from '../src/types/folio';

const preview: Preview = {
  globalTypes: {
    theme: {
      description: 'Folio WCAG 2.2 AA editorial theme',
      toolbar: {
        title: 'Theme',
        icon: 'paintbrush',
        items: THEMES.map((t) => ({ value: t.id, title: t.name })),
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    theme: 'lavender-press',
  },
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: 'padded',
  },
  decorators: [
    (Story, context) => {
      const themeId = (context.globals.theme as ThemeId) || 'lavender-press';
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.theme = themeId;
      }
      return (
        <ThemeProvider initialTheme={themeId}>
          <TooltipProvider>
            <div
              data-theme={themeId}
              style={{
                background: 'var(--paper)',
                color: 'var(--ink)',
                padding: '24px',
                minHeight: '240px',
              }}
            >
              <Story />
            </div>
          </TooltipProvider>
        </ThemeProvider>
      );
    },
  ],
};

export default preview;
