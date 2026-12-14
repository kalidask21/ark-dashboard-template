'use client';

import React, { useId, useMemo, useRef, useState } from 'react';
import { FOLIO_DATA, scaleLinear } from '@/data/folioData';
import type { DumbbellSortKey, PriorityItem } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useContainerWidth, useReducedMotion } from '@/hooks/useChartLayout';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { FigureCaption } from '@/components/ui/FigureCaption';

export interface DumbbellChartProps {
  items?: PriorityItem[];
  initialSort?: DumbbellSortKey;
  revealed?: boolean;
  showCaption?: boolean;
}

const SORT_OPTIONS: { value: DumbbellSortKey; label: string }[] = [
  { value: 'y2026', label: 'By 2026' },
  { value: 'delta', label: 'By change' },
  { value: 'y2024', label: 'By 2024' },
];

export function DumbbellChart({
  items = FOLIO_DATA.priorities,
  initialSort = 'y2026',
  revealed = true,
  showCaption = true,
}: DumbbellChartProps) {
  const [sortBy, setSortBy] = useState<DumbbellSortKey>(initialSort);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const w = useContainerWidth(hostRef, 540, 280);
  const reducedMotion = useReducedMotion();
  const { showTooltip, hideTooltip } = useTooltip();
  const uid = useId();

  const sorted = useMemo(() => {
    return [...items].sort((a, b) => {
      if (sortBy === 'y2026') return b.y2026 - a.y2026;
      if (sortBy === 'y2024') return b.y2024 - a.y2024;
      return b.y2026 - b.y2024 - (a.y2026 - a.y2024);
    });
  }, [items, sortBy]);

  const rankMap = useMemo(() => {
    const map = new Map<string, number>();
    sorted.forEach((d, rank) => map.set(d.item, rank));
    return map;
  }, [sorted]);

  const stacked = w < 460;
  const rH = stacked ? 56 : 44;
  const tPad = stacked ? 28 : 30;
  const labelW = stacked ? 0 : 215;
  const deltaW = stacked ? 0 : 54;
  const plotL = stacked ? 8 : labelW;
  const plotR = stacked ? w - 12 : w - deltaW;
  const xScale = scaleLinear(0, 70, plotL, plotR);
  const h = tPad + items.length * rH + 34;
  const tickStep = plotR - plotL < 240 ? 20 : 10;
  const ticks = [0, 10, 20, 30, 40, 50, 60, 70];

  const tableRows = useMemo(
    () =>
      sorted.map((d) => {
        const diff = d.y2026 - d.y2024;
        return [
          d.item,
          `${d.y2024} %`,
          `${d.y2026} %`,
          `${diff >= 0 ? '+' : '−'}${Math.abs(diff)} pp`,
        ];
      }),
    [sorted]
  );

  return (
    <div>
      <div className="controls-row">
        <span className="h3-sub" style={{ fontSize: '15px' }}>
          % adoption benchmark across sample initiatives, 2024 vs 2026
        </span>
        <SegmentedControl
          options={SORT_OPTIONS}
          value={sortBy}
          onChange={setSortBy}
          ariaLabel="Sort rankings by"
        />
      </div>

      <div ref={hostRef}>
        <svg
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          viewBox={`0 0 ${w} ${h}`}
          role="group"
          aria-labelledby={`${uid}-title ${uid}-desc`}
        >
          <title id={`${uid}-title`}>Benchmark shifts from 2024 to 2026</title>
          <desc id={`${uid}-desc`}>
            Animated dumbbell chart comparing 2024 vs 2026 adoption scores across eight sample
            categories.
          </desc>

          <g>
            <circle
              cx={plotL + 5}
              cy={10}
              r={4.5}
              fill="var(--paper)"
              stroke="var(--ink)"
              strokeWidth={2}
            />
            <text x={plotL + 14} y={14} className="svg-micro">
              2024
            </text>
            <circle cx={plotL + 60} cy={10} r={5} fill="var(--violet)" />
            <text x={plotL + 70} y={14} className="svg-micro">
              2026
            </text>

            {ticks.map((tick) => {
              const x = xScale(tick);
              const showLabel =
                tick % tickStep === 0 ||
                (tickStep === 20 && tick === 70 && plotR - plotL >= 210);
              return (
                <g key={tick}>
                  <line
                    x1={x}
                    y1={tPad}
                    x2={x}
                    y2={h - 24}
                    stroke={tick === 0 ? 'var(--ink)' : 'var(--rule)'}
                    strokeWidth={tick === 0 ? 1.5 : 1}
                  />
                  {showLabel ? (
                    <text x={x} y={h - 6} textAnchor="middle" className="svg-micro">
                      {tick}%
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>

          <g>
            {items.map((d, idx) => {
              const rank = rankMap.get(d.item) ?? idx;
              const y = tPad + rank * rH;
              const trackY = stacked ? 36 : 22;
              const textY = stacked ? 15 : 26;
              const x1 = xScale(d.y2024);
              const x2 = xScale(d.y2026);
              const diff = d.y2026 - d.y2024;
              const sign = diff >= 0 ? '+' : '−';
              const info = {
                cat: d.item,
                val: `${d.y2024}% → ${d.y2026}%`,
                sub: `Change: ${sign}${Math.abs(diff)} pp (2024 to 2026)`,
              };

              return (
                <g
                  key={d.item}
                  tabIndex={0}
                  role="img"
                  aria-label={`${d.item}: 2024 ${d.y2024} percent, 2026 ${d.y2026} percent, change ${sign}${Math.abs(diff)} percentage points`}
                  style={{
                    cursor: 'pointer',
                    transform: `translate3d(0, ${y}px, 0)`,
                    transition: 'transform var(--d-3) var(--ease-in-out)',
                  }}
                  onPointerEnter={(e) => showTooltip(e.currentTarget, info, e)}
                  onPointerMove={(e) => showTooltip(e.currentTarget, info, e)}
                  onPointerLeave={hideTooltip}
                  onFocus={(e) => showTooltip(e.currentTarget, info)}
                  onBlur={hideTooltip}
                >
                  <rect x={0} y={0} width={w} height={rH} fill="transparent" />
                  <text x={0} y={textY} className="svg-label">
                    {d.item}
                  </text>
                  <line
                    x1={x1}
                    x2={x2}
                    y1={trackY}
                    y2={trackY}
                    stroke={diff >= 0 ? 'var(--violet)' : 'var(--vermilion)'}
                    strokeWidth={2}
                    style={{
                      transformOrigin: `${x1}px ${trackY}px`,
                      transform: revealed ? 'scaleX(1)' : 'scaleX(0)',
                      transition: 'transform var(--d-3) var(--ease-out)',
                      transitionDelay: reducedMotion ? '0ms' : `${idx * 60 + 120}ms`,
                    }}
                  />
                  <circle
                    cx={x1}
                    cy={trackY}
                    r={5}
                    fill="var(--paper)"
                    stroke="var(--ink)"
                    strokeWidth={2}
                    style={{
                      opacity: revealed ? 1 : 0,
                      transition: 'opacity var(--d-2) var(--ease-out)',
                      transitionDelay: reducedMotion ? '0ms' : `${idx * 60}ms`,
                    }}
                  />
                  <circle
                    cx={x2}
                    cy={trackY}
                    r={6}
                    fill="var(--violet)"
                    style={{
                      opacity: revealed ? 1 : 0,
                      transition: 'opacity var(--d-2) var(--ease-out)',
                      transitionDelay: reducedMotion ? '0ms' : `${idx * 60 + 360}ms`,
                    }}
                  />
                  <text
                    x={w}
                    y={textY}
                    textAnchor="end"
                    style={{
                      fontSize: '13px',
                      fontWeight: 500,
                      fill: diff >= 0 ? 'var(--violet-ink)' : 'var(--vermilion-ink)',
                    }}
                  >
                    {sign}
                    {Math.abs(diff)} pp
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {showCaption ? (
        <FigureCaption
          fig="FIG. 03"
          caption="Animated dumbbell comparison chart comparing two sample periods with live reordering."
          columns={[
            { label: 'Category', num: false },
            { label: '2024 (%)', num: true },
            { label: '2026 (%)', num: true },
            { label: 'Change (pp)', num: true },
          ]}
          rows={tableRows}
        />
      ) : null}
    </div>
  );
}
