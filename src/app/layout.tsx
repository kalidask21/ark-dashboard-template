import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { cookies } from 'next/headers';
import { DEFAULT_THEME, isValidThemeId, THEME_COOKIE_NAME } from '@/data/folioData';
import type { ThemeId } from '@/types/folio';
import { ThemeProvider } from '@/components/providers/ThemeProvider';
import { TooltipProvider } from '@/components/providers/TooltipProvider';
import './globals.css';

const geist = Geist({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Folio – Interactive Data Visualization & Dashboard Template',
  description:
    'An interactive data visualization and editorial dashboard template built with responsive SVG charts, live filters, scrollytelling columns, and accessible data tables.',
  keywords: [
    'interactive data visualization',
    'interactive dashboard',
    'data dashboard template',
    'Next.js App Router',
    'Server Actions',
    'Storybook',
    'SVG charts',
    'scrollytelling analytics',
    'responsive heatmap',
    'scatter plot regression',
    'accessible charts',
    'CSV export',
  ],
  openGraph: {
    type: 'website',
    siteName: 'Folio',
    title: 'Folio – Interactive Data Visualization & Dashboard Template',
    description:
      'An interactive data visualization and editorial dashboard template built with responsive SVG charts, live filters, scrollytelling columns, and accessible data tables.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Folio – Interactive Data Visualization & Dashboard Template',
    description:
      'An interactive data visualization and editorial dashboard template built with responsive SVG charts, live filters, scrollytelling columns, and accessible data tables.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#6C50F6',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Folio Interactive Data Visualization Dashboard',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'All',
  description:
    'Remixable editorial data visualization and interactive analytics dashboard built with Next.js App Router, Server Actions, reusable SVG chart components, Storybook stories, 7 WCAG 2.2 AA colour themes, and CSV export.',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'USD',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieTheme = cookieStore.get(THEME_COOKIE_NAME)?.value;
  const initialTheme: ThemeId = isValidThemeId(cookieTheme) ? cookieTheme : DEFAULT_THEME;

  return (
    <html
      lang="en-GB"
      data-theme={initialTheme}
      className={`${geist.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <ThemeProvider initialTheme={initialTheme}>
          <TooltipProvider>{children}</TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
