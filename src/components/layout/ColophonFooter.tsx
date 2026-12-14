import React from 'react';
import Link from 'next/link';
import { Logotype } from '@/components/ui/Logotype';

export function ColophonFooter() {
  return (
    <footer className="colophon" role="contentinfo">
      <div className="spread-container">
        <div className="colophon-grid">
          <div className="colophon-col">
            <Logotype variant="footer" />
            <span className="micro-upper" style={{ marginTop: 'var(--s-2)' }}>
              Remixable Editorial Dashboard Showcase
            </span>
          </div>
          <div className="colophon-col">
            <span className="micro-upper">About This Template</span>
            <p>
              Folio is an interactive data visualization and analytics dashboard template built with
              Next.js App Router, Server Actions, reusable React components, custom CSS properties,
              and responsive SVG—zero external charting libraries.
            </p>
          </div>
          <div className="colophon-col">
            <span className="micro-upper">Features &amp; Accessibility</span>
            <p>
              Includes 10 interactive chart patterns, WCAG 2.2 AA contrast across 7 live themes,
              Storybook component stories, keyboard navigation, expandable HTML data tables, and
              Server Action CSV export. Typeset in Geist and Geist Mono.
            </p>
          </div>
          <div className="colophon-col">
            <span className="micro-upper">Remix Note</span>
            <p>
              All numbers, entities, and datasets displayed on this page are illustrative sample
              placeholders ready to remix. Replace the structured dataset in{' '}
              <code>src/data/folioData.ts</code> to launch your own interactive report.
            </p>
          </div>
        </div>

        <div className="colophon-bottom">
          <a href="#s01" className="back-top">
            Back to top ↑
          </a>
          <Link href="/storybook" className="back-top">
            Explore reusable components in Storybook →
          </Link>
        </div>
      </div>
    </footer>
  );
}
