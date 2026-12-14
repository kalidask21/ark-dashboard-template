'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { computeOLS, fmt } from '@/data/folioData';
import type { FolioDataset, OLSResult, RiskRegionKey } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useReducedMotion } from '@/hooks/useChartLayout';
import { HeaderBand } from '@/components/layout/HeaderBand';
import { ThemePanel } from '@/components/layout/ThemePanel';
import { ColophonFooter } from '@/components/layout/ColophonFooter';
import { Logotype } from '@/components/ui/Logotype';
import { GridOverlay } from '@/components/ui/GridOverlay';
import { KpiStrip, type KpiItem } from '@/components/ui/KpiStrip';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { FigureCaption } from '@/components/ui/FigureCaption';
import { UnitMatrixChart } from '@/components/charts/UnitMatrixChart';
import { StackedBarChart } from '@/components/charts/StackedBarChart';
import { RegionalBreakdownTable } from '@/components/charts/RegionalBreakdownTable';
import { DumbbellChart } from '@/components/charts/DumbbellChart';
import { RotatedNumeralBars } from '@/components/charts/RotatedNumeralBars';
import { TimelineExplorer } from '@/components/charts/TimelineExplorer';
import { ScrollytellingColumns } from '@/components/charts/ScrollytellingColumns';
import { ExposureHeatmap } from '@/components/charts/ExposureHeatmap';
import { WaffleChart } from '@/components/charts/WaffleChart';
import { LikertChart } from '@/components/charts/LikertChart';
import { ScatterRegressionChart } from '@/components/charts/ScatterRegressionChart';
import { MarketIndexTable } from '@/components/charts/MarketIndexTable';

export interface FolioDashboardProps {
  data: FolioDataset;
}

const HERO_KPIS: KpiItem[] = [
  {
    value: 412,
    decimals: 0,
    ariaLabel: '412',
    caption: 'sample records rendered live in the interactive unit chart',
  },
  {
    value: 64,
    decimals: 0,
    ariaLabel: '64',
    caption: 'global markets indexed across four geographic regions',
  },
  {
    value: 1.84,
    decimals: 2,
    prefix: '$',
    suffix: 'tn',
    ariaLabel: '$1.84tn',
    caption: 'sample multi-year benchmark volume (forecast interval)',
  },
  {
    value: 14.1,
    decimals: 1,
    suffix: '%',
    ariaLabel: '14.1%',
    caption: 'headline adoption rate in sample dataset (baseline: 9.6 %)',
    delta: '↑ 4.5 pp',
  },
];

const RISK_REGION_OPTIONS: { value: RiskRegionKey; label: string }[] = [
  { value: 'Global', label: 'Global' },
  { value: 'Europe', label: 'Europe' },
  { value: 'Asia-Pacific', label: 'Asia-Pacific' },
  { value: 'Americas', label: 'Americas' },
  { value: 'Middle East & Africa', label: 'Middle East & Africa' },
];

const SCROLLY_STEPS = [
  {
    idx: 0,
    tab: '2019–2021',
    kicker: 'Step 01 · Single-series focus',
    title: '2019–2021: primary category led',
    body: 'Scrolling to or clicking Step 01 isolates Series A (Core platforms), tracking expansion from $112bn in 2019 to $241bn in 2021 while muting adjacent bars for narrative clarity.',
  },
  {
    idx: 1,
    tab: '2022–2024',
    kicker: 'Step 02 · Transition highlight',
    title: '2022–2024: secondary workflows scaled',
    body: 'Step 02 shifts focus onto Series C (Analytics tools), which more than doubled from $141bn in 2022 to $296bn in 2024 as automated pipelines scaled across teams.',
  },
  {
    idx: 2,
    tab: '2023 onwards',
    kicker: 'Step 03 · Full stack & forecast',
    title: '2023 onwards: full composition view',
    body: 'Step 03 restores all four series in full colour—highlighting emerging AI workflows ($36bn to $299bn) and hatched diagonal fill to distinguish projected periods.',
  },
];

export function FolioDashboard({ data }: FolioDashboardProps) {
  const { hideTooltip } = useTooltip();
  const reducedMotion = useReducedMotion();

  const [activeSection, setActiveSection] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [timelineProgress, setTimelineProgress] = useState(0);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({ s01: true });
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [gridOverlayOn, setGridOverlayOn] = useState(false);

  // Cross-chart & section interactive states
  const [highlightRegion, setHighlightRegion] = useState<string | null>(null);
  const [riskRegion, setRiskRegion] = useState<RiskRegionKey>('Global');
  const [activeEventIdx, setActiveEventIdx] = useState(1);
  const [scrollyStep, setScrollyStep] = useState(0);
  const [scatterOls, setScatterOls] = useState<OLSResult | null>(() =>
    computeOLS(data.pricing.deals)
  );

  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const scrollyStepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const themeBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileToggleRef = useRef<HTMLButtonElement | null>(null);

  const jumpTo = useCallback(
    (idx: number) => {
      const secEl = sectionRefs.current[idx];
      if (!secEl) return;
      const heading = secEl.querySelector<HTMLElement>('h1, h2');
      secEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      if (heading) {
        window.setTimeout(
          () => {
            heading.focus({ preventScroll: true });
          },
          reducedMotion ? 0 : 350
        );
      }
    },
    [reducedMotion]
  );

  // Active section scroll spy
  useEffect(() => {
    const els = sectionRefs.current.filter((n): n is HTMLElement => Boolean(n));
    if (els.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-sec-index'));
            if (!Number.isNaN(idx)) {
              setActiveSection(idx);
              const sec = data.sections[idx];
              if (sec && window.location.hash !== `#${sec.id}`) {
                try {
                  history.replaceState(null, '', `#${sec.id}`);
                } catch {
                  // Ignore history errors in sandboxed iframes
                }
              }
            }
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [data.sections]);

  // One-shot section reveal observer
  useEffect(() => {
    if (reducedMotion) {
      const all: Record<string, boolean> = {};
      data.sections.forEach((s) => {
        all[s.id] = true;
      });
      setRevealed(all);
      setTimelineProgress(1);
      return;
    }

    const els = sectionRefs.current.filter((n): n is HTMLElement => Boolean(n));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = entry.target.id;
          setRevealed((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.16, rootMargin: '0px 0px -8% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [data.sections, reducedMotion]);

  // Single rAF scroll loop for header progress bar & Section 05 scroll-drawn line
  useEffect(() => {
    let ticking = false;

    const frame = () => {
      ticking = false;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setScrollProgress(p);

      if (!reducedMotion) {
        const sec05 = sectionRefs.current[4];
        if (sec05) {
          const r = sec05.getBoundingClientRect();
          const vh = window.innerHeight || 800;
          const start = vh * 0.8;
          const end = vh * 0.4;
          const next = Math.max(0, Math.min(1, (start - r.top) / (start - end)));
          setTimelineProgress((prev) => (Math.abs(next - prev) > 0.004 ? next : prev));
        }
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(frame);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    frame();
    return () => window.removeEventListener('scroll', onScroll);
  }, [reducedMotion]);

  // Scrollytelling step observer (Section 06)
  useEffect(() => {
    const nodes = scrollyStepRefs.current.filter((n): n is HTMLButtonElement => Boolean(n));
    if (nodes.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (window.innerWidth < 768) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-step'));
            if (!Number.isNaN(idx)) setScrollyStep(idx);
          }
        }
      },
      { rootMargin: '-50% 0px -50% 0px', threshold: 0 }
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, []);

  // Global keyboard shortcuts (J, K, 1-9, 0, G, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        hideTooltip();
        if (isMobileMenuOpen) {
          setIsMobileMenuOpen(false);
          mobileToggleRef.current?.focus();
        }
        return;
      }
      if (isPanelOpen) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toLowerCase();
      if (key === 'j') {
        e.preventDefault();
        jumpTo(Math.min(data.sections.length - 1, activeSection + 1));
      } else if (key === 'k') {
        e.preventDefault();
        jumpTo(Math.max(0, activeSection - 1));
      } else if (key === 'g') {
        e.preventDefault();
        setGridOverlayOn((prev) => !prev);
      } else if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        const idx = e.key === '0' ? 9 : parseInt(e.key, 10) - 1;
        jumpTo(idx);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [activeSection, data.sections.length, hideTooltip, isMobileMenuOpen, isPanelOpen, jumpTo]);

  const currentRiskEntry = data.riskLimits.regions[riskRegion];
  const activeEvent = data.regulationEvents[activeEventIdx] ?? data.regulationEvents[0];

  const riskTableRows = useMemo(
    () =>
      Object.entries(data.riskLimits.regions).map(([name, obj]) => [
        name,
        `${obj.values[0]} %`,
        `${obj.values[1]} %`,
        `${obj.values[2]} %`,
        String(obj.n),
      ]),
    [data.riskLimits.regions]
  );

  const outlookTableRows = useMemo(
    () => data.outlookBars.labels.map((l, i) => [l, `${data.outlookBars.values[i]} %`]),
    [data.outlookBars]
  );

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <HeaderBand
        sections={data.sections}
        activeIndex={activeSection}
        scrollProgress={scrollProgress}
        onJumpTo={jumpTo}
        isPanelOpen={isPanelOpen}
        onTogglePanel={() => {
          if (isMobileMenuOpen) setIsMobileMenuOpen(false);
          setIsPanelOpen((prev) => !prev);
        }}
        isMobileMenuOpen={isMobileMenuOpen}
        onSetMobileMenuOpen={setIsMobileMenuOpen}
        themeButtonRef={themeBtnRef}
        mobileToggleRef={mobileToggleRef}
      />

      <GridOverlay visible={gridOverlayOn} />

      <main id="main">
        {/* SECTION 01: OVERVIEW (HERO) */}
        <section
          ref={(el) => {
            sectionRefs.current[0] = el;
          }}
          className={`spread${revealed.s01 ? ' is-in' : ''}`}
          id="s01"
          aria-labelledby="h01"
          data-sec-index="0"
        >
          <div className="spread-container">
            <div className="spread-grid">
              <div className="hero-masthead">
                <Logotype variant="hero" />
                <span className="micro-upper" style={{ color: 'var(--ink-3)' }}>
                  Next.js App Router · Server Actions · 10 Interactive Charts · Storybook · 7 Themes
                </span>
              </div>

              <div className="hero-left">
                <div>
                  <p className="kicker">01 — Overview</p>
                  <h1 className="headline-display" id="h01" tabIndex={-1}>
                    <span className="line">
                      <span className="line-inner">Interactive data</span>
                    </span>
                    <span className="line">
                      <span className="line-inner">visualizations built</span>
                    </span>
                    <span className="line">
                      <span className="line-inner">to remix &amp; share.</span>
                    </span>
                  </h1>
                </div>
                <hr className="rule-strong" style={{ margin: 0 }} />
                <p className="lede">
                  Folio is an interactive data visualization and editorial dashboard template built
                  with Next.js App Router, reusable SVG chart components, Server Actions, live
                  filters, scrollytelling columns, and accessible data tables. Explore this
                  412-record sample benchmark across 64 markets, switch among 7 high-contrast
                  themes in the control panel, or inspect every reusable component in Storybook.
                </p>
              </div>

              <div className="hero-right">
                <UnitMatrixChart
                  data={data.heroMatrix}
                  palette={data.palette}
                  highlightRegion={highlightRegion}
                  revealed={Boolean(revealed.s01)}
                />
              </div>

              <KpiStrip items={HERO_KPIS} revealed={Boolean(revealed.s01)} />

              <p className="scroll-cue">
                Scroll, or press J / K to explore all 10 interactive charts (G toggles editorial
                grid) ↓
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 02: BREAKDOWN & STACKED BAR */}
        <section
          ref={(el) => {
            sectionRefs.current[1] = el;
          }}
          className={`spread spread--spined${revealed.s02 ? ' is-in' : ''}`}
          id="s02"
          aria-labelledby="h02"
          data-sec-index="1"
        >
          <div className="spread-container">
            <div className="spread-grid">
              <div className="page-left">
                <h3 className="h3-sub" style={{ marginBottom: 'var(--s-3)' }}>
                  Composition by category (100% stacked bar)
                </h3>
                <StackedBarChart
                  items={data.sampleFunction}
                  revealed={Boolean(revealed.s02)}
                />

                <h3
                  className="h3-sub"
                  style={{ marginTop: 'var(--s-6)', marginBottom: 'var(--s-3)' }}
                >
                  Sortable regional breakdown
                </h3>
                <RegionalBreakdownTable
                  rows={data.sampleRegion}
                  onRowHover={setHighlightRegion}
                />
              </div>

              <div className="page-right page-headline-first">
                <p className="kicker">02 — Stacked bar &amp; table</p>
                <h2 className="headline-h2" id="h02" tabIndex={-1}>
                  <span className="line">
                    <span className="line-inner">Modular components</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">ready to remix for</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">any custom dataset.</span>
                  </span>
                </h2>
                <hr className="rule-strong" />
                <div className="body-cols">
                  <div>
                    <p>
                      This spread pairs a horizontal 100 % stacked bar chart with a sortable
                      regional summary table. Hovering or focusing any row in the table
                      cross-highlights matching squares in the overview unit chart above when
                      grouped by region.
                    </p>
                    <p>
                      The sample breakdown tracks 412 placeholder records across five
                      roles—Leadership (34 %), Operations (27 %), Strategy (21 %), Analytics
                      (12 %) and Other (6 %)—with accessible tooltips on every segment.
                    </p>
                  </div>
                  <div>
                    <p>
                      Every figure on this dashboard includes an expandable HTML data table toggle
                      (&ldquo;Show data table&rdquo;) and keyboard-accessible controls so visual
                      charts never lock out screen-reader or mobile visitors.
                    </p>
                    <p>
                      To remix this template for your own analytics dashboard, market study or
                      quarterly KPI deck, simply replace the illustrative values in the structured
                      TypeScript dataset module.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 03: RANKINGS & DUMBBELL COMPARISON */}
        <section
          ref={(el) => {
            sectionRefs.current[2] = el;
          }}
          className={`spread spread--spined${revealed.s03 ? ' is-in' : ''}`}
          id="s03"
          aria-labelledby="h03"
          data-sec-index="2"
        >
          <div className="spread-container">
            <div className="spread-grid">
              <div className="page-left">
                <p className="kicker">03 — Dumbbell comparison</p>
                <h2 className="headline-h2" id="h03" tabIndex={-1}>
                  <span className="line">
                    <span className="line-inner">Compare period-over-</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">period shifts with</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">animated dumbbells.</span>
                  </span>
                </h2>
                <hr className="rule-strong" />
                <div className="body-cols">
                  <div>
                    <p>
                      Dumbbell range charts highlight how priorities or conversion metrics evolve
                      between two snapshots (shown here as 2024 vs 2026 sample data). Hollow
                      circles mark the baseline while filled dots anchor the latest period.
                    </p>
                    <p>
                      Connecting lines encode direction automatically: primary accent ink signals
                      upward momentum, such as workflow automation (+31 pp) and real-time pipelines
                      (+13 pp), while secondary signal ink flags declines.
                    </p>
                  </div>
                  <div>
                    <p>
                      Use the segmented sort controls to reorder all eight categories smoothly by
                      latest period, net delta, or starting baseline—both visually in SVG and
                      inside the paired accessible data table.
                    </p>
                    <p>
                      Swap in NPS drivers, feature adoption scores, budget allocations or survey
                      rankings to turn this spread into a live comparative scorecard.
                    </p>
                  </div>
                </div>
              </div>

              <div className="page-right">
                <DumbbellChart items={data.priorities} revealed={Boolean(revealed.s03)} />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 04: FILTERED KPI BARS (SIGNATURE SPREAD) */}
        <section
          ref={(el) => {
            sectionRefs.current[3] = el;
          }}
          className={`spread spread--spined${revealed.s04 ? ' is-in' : ''}`}
          id="s04"
          aria-labelledby="h04"
          data-sec-index="3"
        >
          <div className="spread-container">
            <div className="spread-grid">
              <div className="page-left spread-04-left">
                <div className="limits-lead-stat">
                  <span className="micro-upper">
                    Sample KPI · {riskRegion} (n = {currentRiskEntry.n})
                  </span>
                  <span className="limits-lead-num num">{currentRiskEntry.values[1]} %</span>
                  <p className="lede" style={{ maxWidth: '34ch' }}>
                    {riskRegion === 'Global'
                      ? `held quarterly allocation targets steady in the sample dataset, while ${currentRiskEntry.values[2]} % decreased and ${currentRiskEntry.values[0]} % increased.`
                      : `held quarterly allocation targets steady in ${riskRegion}, while ${currentRiskEntry.values[2]} % decreased and ${currentRiskEntry.values[0]} % increased.`}
                  </p>
                </div>

                <div>
                  <hr className="rule-strong" style={{ marginTop: 0 }} />
                  <div className="body-cols">
                    <div>
                      <p>
                        This spread showcases an interactive vertical KPI bar chart with rolling
                        rotated percentage numerals and a synchronized headline stat callout.
                        Selecting any regional filter updates bar heights, rolling numbers and ARIA
                        live summaries together.
                      </p>
                      <p>
                        In the sample data, 58 % of global segments held allocations steady, 24 %
                        reduced targets and 18 % expanded capacity—demonstrating how segmented
                        filters reveal regional differences instantly.
                      </p>
                    </div>
                    <div>
                      <p>
                        Each bar supports Left and Right arrow-key navigation, pointer hover
                        tooltips, and WCAG 2.2 AA contrast pairings across all seven bundled colour
                        themes, including Night Edition dark mode.
                      </p>
                      <p>
                        Use this component for funnel conversions, resource allocation splits,
                        regional quota attainment or quarterly budget comparisons in your own
                        dashboard.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="page-right page-headline-first">
                <p className="kicker">04 — Filtered KPI bars</p>
                <h2 className="headline-h2" id="h04" tabIndex={-1}>
                  <span className="line">
                    <span className="line-inner">Filter regional</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">breakdowns with live</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">animated KPI bars.</span>
                  </span>
                </h2>
                <hr className="rule-strong" />
                <div className="controls-row">
                  <SegmentedControl
                    options={RISK_REGION_OPTIONS}
                    value={riskRegion}
                    onChange={setRiskRegion}
                    ariaLabel="Filter KPI bars by region"
                  />
                </div>
                <p className="sr-only" aria-live="polite">
                  {riskRegion}: {currentRiskEntry.values[0]} % increasing,{' '}
                  {currentRiskEntry.values[1]} % unchanged, {currentRiskEntry.values[2]} %
                  decreasing.
                </p>

                <RotatedNumeralBars
                  labels={data.riskLimits.labels}
                  values={currentRiskEntry.values}
                  colors={data.riskLimits.colors}
                  onColors={['var(--on-violet)', 'var(--on-vermilion)', 'var(--on-magenta)']}
                  maxVal={data.riskLimits.maxAll}
                  revealed={Boolean(revealed.s04)}
                  ariaLabel="Regional KPI distribution bars"
                  getTooltip={(idx, val) => {
                    const nEst = Math.round((val / 100) * currentRiskEntry.n);
                    const globalVal = data.riskLimits.regions.Global.values[idx];
                    const diff = val - globalVal;
                    const diffTxt =
                      riskRegion === 'Global'
                        ? 'Global baseline'
                        : `${diff >= 0 ? '+' : '−'}${Math.abs(diff)} pp vs Global`;
                    return {
                      cat: `${riskRegion} · ${data.riskLimits.labels[idx]}`,
                      val: `${val} %`,
                      sub: `n ≈ ${nEst} sample records (${diffTxt})`,
                    };
                  }}
                />

                <FigureCaption
                  fig="FIG. 04"
                  caption="Animated vertical KPI bars filtered by region with rolling rotated percentage labels."
                  columns={[
                    { label: 'Region', num: false },
                    { label: 'Increasing (%)', num: true },
                    { label: 'Unchanged (%)', num: true },
                    { label: 'Decreasing (%)', num: true },
                    { label: 'n', num: true },
                  ]}
                  rows={riskTableRows}
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 05: SCROLL-DRAWN TIMELINE */}
        <section
          ref={(el) => {
            sectionRefs.current[4] = el;
          }}
          className={`spread spread--spined${revealed.s05 ? ' is-in' : ''}`}
          id="s05"
          aria-labelledby="h05"
          data-sec-index="4"
        >
          <div className="spread-container">
            <div className="spread-grid">
              <div className="page-left">
                <p className="kicker">05 — Scroll timeline</p>
                <h2 className="headline-h2" id="h05" tabIndex={-1}>
                  <span className="line">
                    <span className="line-inner">Pair trend lines</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">with an interactive</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">milestone explorer.</span>
                  </span>
                </h2>
                <hr className="rule-strong" />
                <div className="body-cols">
                  <div>
                    <p>
                      A scroll-scrubbed SVG trajectory tracks sample metric adoption climbing from
                      23 % in 2021 to 55 % in 2026. As the section enters view, the stroke draws
                      progressively along the horizontal axis while honouring reduced-motion
                      settings.
                    </p>
                    <p>
                      Directly beneath the trend line, an aligned milestone track lets readers
                      inspect key product launches, policy shifts or release notes on the exact
                      same time scale.
                    </p>
                  </div>
                  <div>
                    <p>
                      Click any square marker on the 2021–2026 timeline—or move between events
                      using the Left and Right arrow keys—to update the contextual detail card
                      below with full summary notes.
                    </p>
                    <p>
                      On narrow mobile screens, markers automatically switch into an ergonomic tap
                      list while keeping the top overview track intact.
                    </p>
                  </div>
                </div>

                {activeEvent ? (
                  <div className="timeline-detail" aria-live="polite">
                    <div className="timeline-detail-date">{activeEvent.date}</div>
                    <h3 className="timeline-detail-title">{activeEvent.title}</h3>
                    <p className="timeline-detail-body">{activeEvent.summary}</p>
                    <p className="timeline-detail-why">
                      <strong>Template note: </strong>
                      {activeEvent.why}
                    </p>
                  </div>
                ) : null}
              </div>

              <div className="page-right">
                <TimelineExplorer
                  lineData={data.regulationLine}
                  events={data.regulationEvents}
                  activeEventIndex={activeEventIdx}
                  onSelectEvent={setActiveEventIdx}
                  scrollProgress={timelineProgress}
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 06: SCROLLYTELLING COLUMNS */}
        <section
          ref={(el) => {
            sectionRefs.current[5] = el;
          }}
          className={`spread spread--spined${revealed.s06 ? ' is-in' : ''}`}
          id="s06"
          aria-labelledby="h06"
          data-sec-index="5"
        >
          <div className="spread-container">
            <div className="spread-grid scrolly-grid-mid">
              <div className="page-left">
                <p className="kicker">06 — Scrollytelling columns</p>
                <h2 className="headline-h2" id="h06" tabIndex={-1}>
                  <span className="line">
                    <span className="line-inner">Build scrollytelling</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">reports with stacked</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">column charts.</span>
                  </span>
                </h2>
                <hr className="rule-strong" />
                <p className="body-single">
                  Sticky scrollytelling steps guide viewers through an eight-period stacked column
                  dataset—scaling from $214bn to $1,840bn projected—with live series chips and
                  absolute-vs-share view modes.
                </p>

                <div className="scrolly-mobile-tabs">
                  <div className="seg-group" role="group" aria-label="Scrollytelling narrative steps">
                    {SCROLLY_STEPS.map((st) => (
                      <button
                        key={st.idx}
                        type="button"
                        className="seg-btn"
                        aria-pressed={scrollyStep === st.idx}
                        onClick={() => setScrollyStep(st.idx)}
                      >
                        {st.tab}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="scrolly-steps">
                  {SCROLLY_STEPS.map((st) => (
                    <button
                      key={st.idx}
                      ref={(el) => {
                        scrollyStepRefs.current[st.idx] = el;
                      }}
                      type="button"
                      className={`scrolly-step${scrollyStep === st.idx ? ' is-active' : ''}`}
                      data-step={st.idx}
                      aria-pressed={scrollyStep === st.idx}
                      onClick={(e) => {
                        setScrollyStep(st.idx);
                        if (window.innerWidth >= 1024) {
                          e.currentTarget.scrollIntoView({
                            behavior: reducedMotion ? 'auto' : 'smooth',
                            block: 'center',
                          });
                        }
                      }}
                    >
                      <span className="micro-upper">{st.kicker}</span>
                      <span className="scrolly-step-title">{st.title}</span>
                      <span className="scrolly-step-body">{st.body}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="page-right">
                <div className="scrolly-sticky">
                  <ScrollytellingColumns
                    data={data.volume}
                    stepHighlight={scrollyStep}
                    revealed={Boolean(revealed.s06)}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 07: INTERACTIVE HEATMAP (FULL-WIDTH SPREAD, NO SPINE) */}
        <section
          ref={(el) => {
            sectionRefs.current[6] = el;
          }}
          className={`spread${revealed.s07 ? ' is-in' : ''}`}
          id="s07"
          aria-labelledby="h07"
          data-sec-index="6"
        >
          <div className="spread-container">
            <div className="spread-grid">
              <div className="page-full">
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
                    gap: 'var(--s-6)',
                    alignItems: 'end',
                  }}
                >
                  <div>
                    <p className="kicker">07 — Interactive heatmap</p>
                    <h2 className="headline-h2" id="h07" tabIndex={-1}>
                      <span className="line">
                        <span className="line-inner">Compare matrices</span>
                      </span>
                      <span className="line">
                        <span className="line-inner">by category in a</span>
                      </span>
                      <span className="line">
                        <span className="line-inner">sortable heatmap.</span>
                      </span>
                    </h2>
                  </div>
                  <div className="body-cols">
                    <div>
                      <p>
                        This full-width 10×5 matrix heatmap visualizes intensity across ten sample
                        categories and five geographic columns. Sort by any column header to rank
                        categories live, or drag the threshold slider to fade out lower values.
                      </p>
                    </div>
                    <div>
                      <p>
                        Built with semantic HTML tables and an accessible grid role, every cell
                        supports arrow-key navigation, row/column crosshair highlighting, and
                        sticky first-column scrolling on mobile screens.
                      </p>
                    </div>
                  </div>
                </div>

                <hr className="rule-strong" />

                <ExposureHeatmap data={data.exposure} />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 08: WAFFLE & LIKERT SENTIMENT */}
        <section
          ref={(el) => {
            sectionRefs.current[7] = el;
          }}
          className={`spread spread--spined${revealed.s08 ? ' is-in' : ''}`}
          id="s08"
          aria-labelledby="h08"
          data-sec-index="7"
        >
          <div className="spread-container">
            <div className="spread-grid">
              <div className="page-left">
                <WaffleChart data={data.waffle} />

                <div style={{ marginTop: 'var(--s-6)' }}>
                  <LikertChart items={data.likert} revealed={Boolean(revealed.s08)} />
                </div>
              </div>

              <div className="page-right page-headline-first">
                <p className="kicker">08 — Waffle &amp; Likert charts</p>
                <h2 className="headline-h2" id="h08" tabIndex={-1}>
                  <span className="line">
                    <span className="line-inner">Visualize parts-of-a-</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">whole and survey</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">sentiment together.</span>
                  </span>
                </h2>
                <hr className="rule-strong" />
                <div className="body-cols">
                  <div>
                    <p>
                      The 10×10 waffle lattice translates percentage splits into 100 discrete
                      squares—combining solid fills, hatched patterns and outlined cells to show
                      verified (23 %), estimated (41 %) and unverified (36 %) sample coverage.
                    </p>
                    <p>
                      Switching segments ripples sequentially through the cells and updates the
                      oversized rolling KPI figure alongside, giving readers both visual texture
                      and exact ratio clarity.
                    </p>
                  </div>
                  <div>
                    <p>
                      Directly below, a diverging stacked Likert bar chart aligns five-point survey
                      responses around a shared neutral midpoint so net agreement and disagreement
                      are scannable at a glance.
                    </p>
                    <p>
                      Remix these two visual patterns for QA audit coverage, customer satisfaction
                      studies, employee pulse surveys or SLA compliance scorecards.
                    </p>
                  </div>
                </div>
                <div className="evidence-summary-strip" aria-label="Sample summary ratios">
                  <div>
                    <span
                      className="h3-sub num"
                      style={{
                        fontSize: '36px',
                        fontWeight: 400,
                        display: 'block',
                        marginBottom: '4px',
                      }}
                    >
                      70 %
                    </span>
                    <span className="fig-text">agree interactive visuals clarify complex data</span>
                  </div>
                  <div>
                    <span
                      className="h3-sub num"
                      style={{
                        fontSize: '36px',
                        fontWeight: 400,
                        display: 'block',
                        marginBottom: '4px',
                      }}
                    >
                      70 %
                    </span>
                    <span className="fig-text">expect accessible data tables alongside charts</span>
                  </div>
                  <div>
                    <span
                      className="h3-sub num"
                      style={{
                        fontSize: '36px',
                        fontWeight: 400,
                        display: 'block',
                        marginBottom: '4px',
                      }}
                    >
                      19 %
                    </span>
                    <span className="fig-text">rely solely on static spreadsheet exports</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 09: SCATTER & OLS REGRESSION */}
        <section
          ref={(el) => {
            sectionRefs.current[8] = el;
          }}
          className={`spread spread--spined${revealed.s09 ? ' is-in' : ''}`}
          id="s09"
          aria-labelledby="h09"
          data-sec-index="8"
        >
          <div className="spread-container">
            <div className="spread-grid">
              <div className="page-left">
                <p className="kicker">09 — Scatter &amp; regression</p>
                <h2 className="headline-h2" id="h09" tabIndex={-1}>
                  <span className="line">
                    <span className="line-inner">Compute live OLS</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">trend lines across</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">filtered scatter plots.</span>
                  </span>
                </h2>
                <hr className="rule-strong" />
                <div className="body-cols">
                  <div>
                    <p>
                      Explore correlation across 30 sample observations with a multi-shape SVG
                      scatter plot and Server Action-validated ordinary least-squares (OLS) trend
                      line. Across all active points, each readiness index point shifts cost by{' '}
                      <strong>
                        {scatterOls ? `${fmt(Math.abs(scatterOls.slope), 1)} pts` : '—'}
                      </strong>
                      .
                    </p>
                    <p>
                      Distinct geometric markers (circles, squares, triangles, diamonds and hollow
                      rings) keep every category distinguishable even without relying on colour
                      alone.
                    </p>
                  </div>
                  <div>
                    <p>
                      Use the category toggles and minimum-score range slider opposite to isolate
                      subsets. Excluded points fade into background context while the slope and R²
                      goodness-of-fit recalculate in real time.
                    </p>
                    <p>
                      Keyboard users can Tab into the chart canvas and move spatially between
                      active data points using the arrow keys.
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    marginTop: 'var(--s-6)',
                    paddingTop: 'var(--s-4)',
                    borderTop: '1px solid var(--rule)',
                    display: 'flex',
                    gap: 'var(--s-6)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <span className="micro-upper" style={{ display: 'block', marginBottom: '4px' }}>
                      OLS Slope
                    </span>
                    <span className="h3-sub num">
                      {scatterOls
                        ? `${scatterOls.slope <= 0 ? '−' : '+'}${fmt(Math.abs(scatterOls.slope), 1)} pts per index point`
                        : 'Insufficient points'}
                    </span>
                  </div>
                  <div>
                    <span className="micro-upper" style={{ display: 'block', marginBottom: '4px' }}>
                      Fit
                    </span>
                    <span className="h3-sub num">
                      {scatterOls ? `R² ${fmt(scatterOls.r2, 2)}` : 'R² —'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="page-right">
                <ScatterRegressionChart
                  data={data.pricing}
                  onStatsChange={setScatterOls}
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 10: SEARCHABLE TABLE & CSV EXPORT */}
        <section
          ref={(el) => {
            sectionRefs.current[9] = el;
          }}
          className={`spread spread--spined spread--compact${revealed.s10 ? ' is-in' : ''}`}
          id="s10"
          aria-labelledby="h10"
          data-sec-index="9"
        >
          <div className="spread-container">
            <div className="spread-grid">
              <div className="page-left">
                <h3 className="h3-sub" style={{ fontSize: '15px', marginBottom: 'var(--s-4)' }}>
                  Sample forward projection mix across 12-month scenarios…
                </h3>
                <RotatedNumeralBars
                  labels={data.outlookBars.labels}
                  values={data.outlookBars.values}
                  colors={data.outlookBars.colors}
                  onColors={['var(--on-vermilion)', 'var(--on-violet)', 'var(--on-magenta)']}
                  maxVal={data.outlookBars.maxAll}
                  compact
                  revealed={Boolean(revealed.s10)}
                  ariaLabel="Sample forward projection distribution"
                  getTooltip={(idx, val) => ({
                    cat: `Next 12 months · ${data.outlookBars.labels[idx]}`,
                    val: `${val} %`,
                    sub: `n ≈ ${Math.round((val / 100) * 412)} of 412 sample records`,
                  })}
                />
                <FigureCaption
                  fig="FIG. 10A"
                  caption="Compact three-bar scenario summary across sample 12-month projections."
                  columns={[
                    { label: 'Scenario', num: false },
                    { label: 'Share (%)', num: true },
                  ]}
                  rows={outlookTableRows}
                />
              </div>

              <div className="page-right page-headline-first">
                <p className="kicker">10 — Searchable table &amp; CSV</p>
                <h2 className="headline-h2" id="h10" tabIndex={-1}>
                  <span className="line">
                    <span className="line-inner">Search, sort, filter</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">and export structured</span>
                  </span>
                  <span className="line">
                    <span className="line-inner">tables to CSV.</span>
                  </span>
                </h2>
                <hr className="rule-strong" />
                <div className="body-cols">
                  <div>
                    <p>
                      The closing spread pairs a compact three-bar scenario summary with a
                      full-width, searchable data table containing inline bar meters and SVG trend
                      sparklines across 16 sample markets.
                    </p>
                  </div>
                  <div>
                    <p>
                      Filter live by keyword or geographic region, click any column header to sort
                      ascending or descending, and export the currently filtered rows straight to a
                      clean CSV file via a Next.js Server Action.
                    </p>
                  </div>
                </div>
              </div>

              {/* Part B: Full-width interactive market index table */}
              <div
                className="page-full"
                style={{
                  marginTop: 'var(--s-6)',
                  marginBottom: 'calc(-1 * var(--s-6))',
                  paddingTop: 'var(--s-6)',
                  paddingBottom: 'var(--s-6)',
                  borderTop: '1px solid var(--ink)',
                  background: 'var(--paper)',
                  position: 'relative',
                  zIndex: 2,
                }}
              >
                <MarketIndexTable initialMarkets={data.markets} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <ColophonFooter />

      <ThemePanel
        open={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        returnFocusRef={themeBtnRef}
      />
    </>
  );
}
