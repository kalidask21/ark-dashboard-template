'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { FOLIO_DATA, THEMES } from '@/data/folioData';
import type {
  DumbbellSortKey,
  LikertSortMode,
  MatrixMode,
  RiskRegionKey,
  ThemeId,
  WaffleSegmentKey,
} from '@/types/folio';
import { useTheme } from '@/components/providers/ThemeProvider';
import { ThemePanel } from '@/components/layout/ThemePanel';
import { Logotype } from '@/components/ui/Logotype';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { FigureCaption } from '@/components/ui/FigureCaption';
import { KpiStrip } from '@/components/ui/KpiStrip';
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

type StoryId =
  | 'ui-logotype'
  | 'ui-segmented'
  | 'ui-caption'
  | 'ui-kpi'
  | 'chart-matrix'
  | 'chart-stacked'
  | 'chart-regional-table'
  | 'chart-dumbbell'
  | 'chart-rotated-bars'
  | 'chart-timeline'
  | 'chart-scrolly'
  | 'chart-heatmap'
  | 'chart-waffle'
  | 'chart-likert'
  | 'chart-scatter'
  | 'chart-market-table';

type ViewportSize = 'full' | 'tablet' | 'mobile';

interface StoryEntry {
  id: StoryId;
  group: 'UI Primitives' | 'Interactive Charts';
  name: string;
  file: string;
  description: string;
  propsSummary: string[];
}

const STORIES: StoryEntry[] = [
  {
    id: 'ui-logotype',
    group: 'UI Primitives',
    name: 'Logotype',
    file: 'src/components/ui/Logotype.stories.tsx',
    description: 'Editorial masthead wordmark with three typographic scales (hero, band, footer).',
    propsSummary: ['variant: "hero" | "band" | "footer"', 'brand: string', 'title: string', 'year?: string'],
  },
  {
    id: 'ui-segmented',
    group: 'UI Primitives',
    name: 'SegmentedControl',
    file: 'src/components/ui/SegmentedControl.stories.tsx',
    description: 'Accessible hairline segmented button group with aria-pressed states and touch targets.',
    propsSummary: ['options: SegmentedOption<T>[]', 'value: T', 'onChange: (v: T) => void', 'ariaLabel: string'],
  },
  {
    id: 'ui-caption',
    group: 'UI Primitives',
    name: 'FigureCaption',
    file: 'src/components/ui/FigureCaption.stories.tsx',
    description: 'Standard editorial figure metadata block paired with an expandable HTML data table.',
    propsSummary: ['fig: string', 'caption: string', 'source?: string', 'columns?: FigureTableColumn[]', 'rows?: string[][]'],
  },
  {
    id: 'ui-kpi',
    group: 'UI Primitives',
    name: 'KpiStrip',
    file: 'src/components/ui/KpiStrip.stories.tsx',
    description: 'Four-column headline metric strip with cubic ease-out count-up animation.',
    propsSummary: ['items: KpiItem[]', 'revealed?: boolean', 'ariaLabel?: string'],
  },
  {
    id: 'chart-matrix',
    group: 'Interactive Charts',
    name: 'UnitMatrixChart',
    file: 'src/components/charts/UnitMatrixChart.stories.tsx',
    description: '412-square responsive SVG unit matrix with live disaggregation and region highlight.',
    propsSummary: ['data?: HeroMatrixData', 'initialMode?: MatrixMode', 'highlightRegion?: string | null', 'revealed?: boolean'],
  },
  {
    id: 'chart-stacked',
    group: 'Interactive Charts',
    name: 'StackedBarChart',
    file: 'src/components/charts/StackedBarChart.stories.tsx',
    description: '100% horizontal stacked bar with staggered leader ticks and compact mobile legend.',
    propsSummary: ['items?: SampleFunctionItem[]', 'revealed?: boolean', 'showCaption?: boolean'],
  },
  {
    id: 'chart-regional-table',
    group: 'Interactive Charts',
    name: 'RegionalBreakdownTable',
    file: 'src/components/charts/RegionalBreakdownTable.stories.tsx',
    description: 'Sortable summary table with inline proportional bar tracks and row hover callback.',
    propsSummary: ['rows?: SampleRegionRow[]', 'onRowHover?: (region: string | null) => void'],
  },
  {
    id: 'chart-dumbbell',
    group: 'Interactive Charts',
    name: 'DumbbellChart',
    file: 'src/components/charts/DumbbellChart.stories.tsx',
    description: 'Animated 2024 vs 2026 range comparison with directional ink and smooth live sorting.',
    propsSummary: ['items?: PriorityItem[]', 'initialSort?: "y2026" | "delta" | "y2024"', 'revealed?: boolean'],
  },
  {
    id: 'chart-rotated-bars',
    group: 'Interactive Charts',
    name: 'RotatedNumeralBars',
    file: 'src/components/charts/RotatedNumeralBars.stories.tsx',
    description: 'Signature editorial KPI bars with dual-layer clip-path inverted contrast numerals.',
    propsSummary: ['labels: string[]', 'values: number[]', 'colors: string[]', 'compact?: boolean', 'maxVal?: number'],
  },
  {
    id: 'chart-timeline',
    group: 'Interactive Charts',
    name: 'TimelineExplorer',
    file: 'src/components/charts/TimelineExplorer.stories.tsx',
    description: 'Scroll-scrubbed SVG trajectory paired with staggered milestone nodes and detail card.',
    propsSummary: ['lineData?: RegulationPoint[]', 'events?: RegulationEvent[]', 'scrollProgress?: number', 'showInlineDetail?: boolean'],
  },
  {
    id: 'chart-scrolly',
    group: 'Interactive Charts',
    name: 'ScrollytellingColumns',
    file: 'src/components/charts/ScrollytellingColumns.stories.tsx',
    description: 'Stacked column chart with SVG hatch patterns for estimates, series chips, and focus steps.',
    propsSummary: ['data?: VolumeData', 'stepHighlight?: number', 'initialMode?: "abs" | "share"'],
  },
  {
    id: 'chart-heatmap',
    group: 'Interactive Charts',
    name: 'ExposureHeatmap',
    file: 'src/components/charts/ExposureHeatmap.stories.tsx',
    description: '10×5 sortable semantic table heatmap with threshold slider and keyboard grid navigation.',
    propsSummary: ['data?: ExposureData', 'initialThreshold?: number', 'showCaption?: boolean'],
  },
  {
    id: 'chart-waffle',
    group: 'Interactive Charts',
    name: 'WaffleChart',
    file: 'src/components/charts/WaffleChart.stories.tsx',
    description: '10×10 SVG waffle lattice with diagonal hatch patterns and giant rolling KPI numeral.',
    propsSummary: ['data?: Record<WaffleSegmentKey, WaffleSplit>', 'initialSegment?: WaffleSegmentKey'],
  },
  {
    id: 'chart-likert',
    group: 'Interactive Charts',
    name: 'LikertChart',
    file: 'src/components/charts/LikertChart.stories.tsx',
    description: 'Diverging 5-point Likert sentiment bars centered around neutral midpoint.',
    propsSummary: ['items?: LikertItem[]', 'initialSort?: "original" | "agree"', 'revealed?: boolean'],
  },
  {
    id: 'chart-scatter',
    group: 'Interactive Charts',
    name: 'ScatterRegressionChart',
    file: 'src/components/charts/ScatterRegressionChart.stories.tsx',
    description: 'Multi-shape scatter plot with Server Action OLS regression and spatial arrow-key navigation.',
    propsSummary: ['data?: PricingData', 'initialMinScore?: number', 'initialShowTrend?: boolean', 'useServerRegression?: boolean'],
  },
  {
    id: 'chart-market-table',
    group: 'Interactive Charts',
    name: 'MarketIndexTable',
    file: 'src/components/charts/MarketIndexTable.stories.tsx',
    description: 'Searchable, sortable market table with SVG sparklines and Server Action CSV export.',
    propsSummary: ['initialMarkets?: MarketRow[]', 'useServerActions?: boolean'],
  },
];

export function StorybookWorkbench() {
  const { theme, setTheme } = useTheme();
  const [selectedId, setSelectedId] = useState<StoryId>('chart-rotated-bars');
  const [viewport, setViewport] = useState<ViewportSize>('full');
  const [showCaptions, setShowCaptions] = useState(true);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const themeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Interactive story args state
  const [logoVariant, setLogoVariant] = useState<'hero' | 'band' | 'footer'>('hero');
  const [segDemoVal, setSegDemoVal] = useState('Europe');
  const [matrixMode, setMatrixMode] = useState<MatrixMode>('region');
  const [dumbbellSort, setDumbbellSort] = useState<DumbbellSortKey>('y2026');
  const [barsRegion, setBarsRegion] = useState<RiskRegionKey>('Global');
  const [barsCompact, setBarsCompact] = useState(false);
  const [timelineProg, setTimelineProg] = useState(1);
  const [scrollyStep, setScrollyStep] = useState(2);
  const [heatmapThresh, setHeatmapThresh] = useState(0);
  const [waffleSeg, setWaffleSeg] = useState<WaffleSegmentKey>('All');
  const [likertSort, setLikertSort] = useState<LikertSortMode>('original');
  const [scatterMin, setScatterMin] = useState(0);

  const currentStory = useMemo(
    () => STORIES.find((s) => s.id === selectedId) ?? STORIES[0],
    [selectedId]
  );

  const canvasMaxWidth =
    viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%';

  const renderCanvas = () => {
    switch (selectedId) {
      case 'ui-logotype':
        return (
          <div
            style={{
              background: logoVariant === 'band' ? 'var(--band)' : 'transparent',
              padding: logoVariant === 'band' ? '14px 18px' : '8px 0',
              display: 'inline-block',
            }}
          >
            <Logotype variant={logoVariant} />
          </div>
        );
      case 'ui-segmented':
        return (
          <SegmentedControl
            ariaLabel="Interactive region demo"
            value={segDemoVal}
            onChange={setSegDemoVal}
            options={[
              { value: 'Global', label: 'Global' },
              { value: 'Europe', label: 'Europe' },
              { value: 'Asia-Pacific', label: 'Asia-Pacific' },
              { value: 'Americas', label: 'Americas' },
            ]}
          />
        );
      case 'ui-caption':
        return (
          <FigureCaption
            fig="FIG. 01"
            caption="Editorial figure caption with accessible expandable HTML data table."
            columns={[
              { label: 'Region', num: false },
              { label: 'Records (n)', num: true },
              { label: 'Share (%)', num: true },
            ]}
            rows={[
              ['Europe', '148', '35.9 %'],
              ['Asia-Pacific', '121', '29.4 %'],
              ['Americas', '87', '21.1 %'],
              ['Middle East & Africa', '56', '13.6 %'],
            ]}
            defaultExpanded
          />
        );
      case 'ui-kpi':
        return (
          <KpiStrip
            revealed
            items={[
              { value: 412, decimals: 0, ariaLabel: '412', caption: 'sample records rendered live' },
              { value: 64, decimals: 0, ariaLabel: '64', caption: 'global markets indexed' },
              {
                value: 1.84,
                decimals: 2,
                prefix: '$',
                suffix: 'tn',
                ariaLabel: '$1.84tn',
                caption: 'sample benchmark volume',
              },
              {
                value: 14.1,
                decimals: 1,
                suffix: '%',
                ariaLabel: '14.1%',
                caption: 'headline adoption rate',
                delta: '↑ 4.5 pp',
              },
            ]}
          />
        );
      case 'chart-matrix':
        return (
          <UnitMatrixChart
            key={matrixMode}
            initialMode={matrixMode}
            revealed
            showCaption={showCaptions}
          />
        );
      case 'chart-stacked':
        return <StackedBarChart revealed showCaption={showCaptions} />;
      case 'chart-regional-table':
        return <RegionalBreakdownTable showCaption={showCaptions} />;
      case 'chart-dumbbell':
        return (
          <DumbbellChart
            key={dumbbellSort}
            initialSort={dumbbellSort}
            revealed
            showCaption={showCaptions}
          />
        );
      case 'chart-rotated-bars': {
        const entry = FOLIO_DATA.riskLimits.regions[barsRegion];
        return (
          <RotatedNumeralBars
            labels={FOLIO_DATA.riskLimits.labels}
            values={entry.values}
            colors={FOLIO_DATA.riskLimits.colors}
            onColors={['var(--on-violet)', 'var(--on-vermilion)', 'var(--on-magenta)']}
            maxVal={FOLIO_DATA.riskLimits.maxAll}
            compact={barsCompact}
            revealed
          />
        );
      }
      case 'chart-timeline':
        return (
          <TimelineExplorer
            scrollProgress={timelineProg}
            showCaption={showCaptions}
            showInlineDetail
          />
        );
      case 'chart-scrolly':
        return (
          <ScrollytellingColumns
            stepHighlight={scrollyStep}
            revealed
            showCaption={showCaptions}
          />
        );
      case 'chart-heatmap':
        return (
          <ExposureHeatmap
            key={heatmapThresh}
            initialThreshold={heatmapThresh}
            showCaption={showCaptions}
          />
        );
      case 'chart-waffle':
        return (
          <WaffleChart
            key={waffleSeg}
            initialSegment={waffleSeg}
            showCaption={showCaptions}
          />
        );
      case 'chart-likert':
        return (
          <LikertChart
            key={likertSort}
            initialSort={likertSort}
            revealed
            showCaption={showCaptions}
          />
        );
      case 'chart-scatter':
        return (
          <ScatterRegressionChart
            key={scatterMin}
            initialMinScore={scatterMin}
            showInlineReadout
            showCaption={showCaptions}
          />
        );
      case 'chart-market-table':
        return <MarketIndexTable />;
    }
  };

  const renderStoryControls = () => {
    switch (selectedId) {
      case 'ui-logotype':
        return (
          <SegmentedControl
            ariaLabel="Logotype variant"
            value={logoVariant}
            onChange={setLogoVariant}
            options={[
              { value: 'hero', label: 'Hero' },
              { value: 'band', label: 'Band' },
              { value: 'footer', label: 'Footer' },
            ]}
          />
        );
      case 'chart-matrix':
        return (
          <SegmentedControl
            ariaLabel="Initial matrix mode"
            value={matrixMode}
            onChange={setMatrixMode}
            options={[
              { value: 'all', label: 'All' },
              { value: 'region', label: 'Region' },
              { value: 'assetSize', label: 'Tier' },
              { value: 'role', label: 'Segment' },
            ]}
          />
        );
      case 'chart-dumbbell':
        return (
          <SegmentedControl
            ariaLabel="Dumbbell initial sort"
            value={dumbbellSort}
            onChange={setDumbbellSort}
            options={[
              { value: 'y2026', label: 'By 2026' },
              { value: 'delta', label: 'By change' },
              { value: 'y2024', label: 'By 2024' },
            ]}
          />
        );
      case 'chart-rotated-bars':
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s-3)', alignItems: 'center' }}>
            <SegmentedControl
              ariaLabel="Region preset"
              value={barsRegion}
              onChange={setBarsRegion}
              options={[
                { value: 'Global', label: 'Global' },
                { value: 'Europe', label: 'Europe' },
                { value: 'Asia-Pacific', label: 'APAC' },
                { value: 'Americas', label: 'Americas' },
                { value: 'Middle East & Africa', label: 'MEA' },
              ]}
            />
            <label className="check-control">
              <input
                type="checkbox"
                checked={barsCompact}
                onChange={(e) => setBarsCompact(e.target.checked)}
              />
              <span>Compact outlook height</span>
            </label>
          </div>
        );
      case 'chart-timeline':
        return (
          <label className="range-control">
            <span>
              Scroll progress <strong className="num">{Math.round(timelineProg * 100)}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={timelineProg}
              onChange={(e) => setTimelineProg(parseFloat(e.target.value))}
            />
          </label>
        );
      case 'chart-scrolly':
        return (
          <SegmentedControl
            ariaLabel="Scrollytelling highlight step"
            value={String(scrollyStep)}
            onChange={(v) => setScrollyStep(Number(v))}
            options={[
              { value: '0', label: 'Step 01 (Core)' },
              { value: '1', label: 'Step 02 (Analytics)' },
              { value: '2', label: 'Step 03 (All series)' },
            ]}
          />
        );
      case 'chart-heatmap':
        return (
          <label className="range-control">
            <span>
              Initial threshold <strong className="num">{heatmapThresh}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={90}
              step={5}
              value={heatmapThresh}
              onChange={(e) => setHeatmapThresh(parseInt(e.target.value, 10))}
            />
          </label>
        );
      case 'chart-waffle':
        return (
          <SegmentedControl
            ariaLabel="Waffle segment preset"
            value={waffleSeg}
            onChange={setWaffleSeg}
            options={[
              { value: 'All', label: 'All' },
              { value: 'Small', label: 'Small' },
              { value: 'Mid-market', label: 'Mid-market' },
              { value: 'Enterprise', label: 'Enterprise' },
            ]}
          />
        );
      case 'chart-likert':
        return (
          <SegmentedControl
            ariaLabel="Likert initial sort"
            value={likertSort}
            onChange={setLikertSort}
            options={[
              { value: 'original', label: 'Original order' },
              { value: 'agree', label: 'By agreement' },
            ]}
          />
        );
      case 'chart-scatter':
        return (
          <label className="range-control">
            <span>
              Initial min score <strong className="num">{scatterMin}</strong>
            </span>
            <input
              type="range"
              min={0}
              max={80}
              step={5}
              value={scatterMin}
              onChange={(e) => setScatterMin(parseInt(e.target.value, 10))}
            />
          </label>
        );
      default:
        return (
          <span className="mono-meta">
            Interact directly with the component canvas above or switch themes/viewports.
          </span>
        );
    }
  };

  return (
    <div style={{ minHeight: '100svh', background: 'var(--paper)', color: 'var(--ink)' }}>
      {/* Fixed Folio Band Header */}
      <header className="band" role="banner">
        <div className="band-inner">
          <div className="band-left">
            <span className="band-folio num">SB</span>
            <span className="band-running">Storybook Component Workbench · 16 Stories</span>
          </div>
          <div className="band-logo-wrap" aria-hidden="true">
            <Logotype variant="band" title="Component Storybook" year="v11" />
          </div>
          <div className="band-right">
            <Link href="/" className="band-btn">
              <span>← Back to Dashboard</span>
            </Link>
            <button
              ref={themeBtnRef}
              type="button"
              className="band-btn"
              aria-expanded={isPanelOpen}
              aria-controls="themePanel"
              aria-haspopup="dialog"
              onClick={() => setIsPanelOpen((prev) => !prev)}
            >
              <span className="band-btn-glyph" aria-hidden="true" />
              <span className="band-btn-label">Control panel</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Workbench */}
      <div
        className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]"
        style={{ paddingTop: '40px', minHeight: '100svh' }}
      >
        {/* Sidebar Navigation */}
        <aside
          style={{
            borderRight: '1px solid var(--rule)',
            background: 'var(--paper-raised)',
            padding: 'var(--s-4)',
          }}
          aria-label="Component stories"
        >
          <div style={{ marginBottom: 'var(--s-4)', paddingBottom: 'var(--s-3)', borderBottom: '1px solid var(--ink)' }}>
            <span className="micro-upper" style={{ display: 'block', marginBottom: '4px' }}>
              Storybook Catalog
            </span>
            <p className="fig-text">
              CSF 3.0 stories in <code>src/**/*.stories.tsx</code> · run{' '}
              <code>npm run storybook</code> for standalone CLI.
            </p>
          </div>

          {(['UI Primitives', 'Interactive Charts'] as const).map((group) => (
            <div key={group} style={{ marginBottom: 'var(--s-4)' }}>
              <span
                className="micro-upper"
                style={{ display: 'block', marginBottom: 'var(--s-2)', color: 'var(--ink-3)' }}
              >
                {group}
              </span>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, borderTop: '1px solid var(--rule)' }}>
                {STORIES.filter((s) => s.group === group).map((story) => {
                  const active = story.id === selectedId;
                  return (
                    <li key={story.id} style={{ borderBottom: '1px solid var(--rule)' }}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(story.id)}
                        aria-current={active ? 'page' : undefined}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '9px 10px',
                          border: 0,
                          cursor: 'pointer',
                          fontFamily: 'var(--font-sans)',
                          fontSize: 'var(--t-label)',
                          fontWeight: active ? 600 : 500,
                          background: active ? 'var(--ink)' : 'transparent',
                          color: active ? 'var(--paper)' : 'var(--ink)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                        }}
                      >
                        <span>{story.name}</span>
                        {active ? <span aria-hidden="true">→</span> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </aside>

        {/* Canvas + Controls */}
        <main style={{ padding: 'var(--s-5) var(--outer-margin)' }}>
          {/* Toolbar */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--s-3)',
              paddingBottom: 'var(--s-4)',
              borderBottom: '1px solid var(--ink)',
              marginBottom: 'var(--s-4)',
            }}
          >
            <div>
              <span className="micro-upper" style={{ display: 'block', marginBottom: '4px' }}>
                {currentStory.group} · <code>{currentStory.file}</code>
              </span>
              <h1 className="h3-sub" style={{ fontSize: '28px' }}>
                {currentStory.name}
              </h1>
              <p className="fig-text" style={{ marginTop: '4px' }}>
                {currentStory.description}
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s-3)', alignItems: 'center' }}>
              <SegmentedControl
                ariaLabel="Canvas viewport width"
                value={viewport}
                onChange={setViewport}
                options={[
                  { value: 'full', label: 'Desktop' },
                  { value: 'tablet', label: 'Tablet' },
                  { value: 'mobile', label: 'Mobile' },
                ]}
              />

              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 'var(--t-label)' }}>
                <span className="micro-upper">Theme</span>
                <select
                  className="text-input"
                  style={{ minWidth: '150px' }}
                  value={theme}
                  onChange={(e) => setTheme(e.target.value as ThemeId)}
                  aria-label="Preview colour theme"
                >
                  {THEMES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>

              {selectedId.startsWith('chart-') &&
              selectedId !== 'chart-rotated-bars' &&
              selectedId !== 'chart-market-table' ? (
                <label className="check-control">
                  <input
                    type="checkbox"
                    checked={showCaptions}
                    onChange={(e) => setShowCaptions(e.target.checked)}
                  />
                  <span>Show figure caption</span>
                </label>
              ) : null}
            </div>
          </div>

          {/* Story Canvas */}
          <div
            style={{
              background: 'var(--paper)',
              border: '1px solid var(--ink)',
              padding: 'var(--s-5)',
              marginBottom: 'var(--s-4)',
              overflowX: 'auto',
            }}
          >
            <div style={{ maxWidth: canvasMaxWidth, margin: '0 auto', transition: 'max-width 200ms ease' }}>
              {renderCanvas()}
            </div>
          </div>

          {/* Controls & Props Doc Panel */}
          <div
            className="grid grid-cols-1 md:grid-cols-2"
            style={{
              gap: 'var(--s-4)',
              border: '1px solid var(--rule)',
              background: 'var(--paper-raised)',
              padding: 'var(--s-4)',
            }}
          >
            <div>
              <span className="micro-upper" style={{ display: 'block', marginBottom: 'var(--s-2)' }}>
                Interactive Story Args
              </span>
              {renderStoryControls()}
            </div>

            <div>
              <span className="micro-upper" style={{ display: 'block', marginBottom: 'var(--s-2)' }}>
                Component Props API
              </span>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: 'var(--t-label)', color: 'var(--ink-2)' }}>
                {currentStory.propsSummary.map((p) => (
                  <li key={p} style={{ marginBottom: '4px' }}>
                    <code style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--ink)' }}>
                      {p}
                    </code>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </main>
      </div>

      <ThemePanel
        open={isPanelOpen}
        onClose={() => setIsPanelOpen(false)}
        returnFocusRef={themeBtnRef}
      />
    </div>
  );
}
