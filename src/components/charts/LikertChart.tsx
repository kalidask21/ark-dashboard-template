'use client';

import React, { useId, useMemo, useRef, useState } from 'react';
import { FOLIO_DATA } from '@/data/folioData';
import type { LikertItem, LikertSortMode } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useContainerWidth, useReducedMotion } from '@/hooks/useChartLayout';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { FigureCaption } from '@/components/ui/FigureCaption';

export interface LikertChartProps {
  items?: LikertItem[];
  initialSort?: LikertSortMode;
  revealed?: boolean;
  showCaption?: boolean;
}

const LIKERT_CATS = [
  { label: 'Strongly disagree', color: 'var(--vermilion)' },
  { label: 'Disagree', color: 'var(--vermilion-tint)' },
  { label: 'Neutral', color: 'var(--neutral-data)' },
  { label: 'Agree', color: 'var(--violet-tint)' },
  { label: 'Strongly agree', color: 'var(--violet)' },
];

const SORT_OPTIONS: { value: LikertSortMode; label: string }[] = [
  { value: 'original', label: 'Original order' },
  { value: 'agree', label: 'Sort by agreement' },
];

function wrapWords(str: string, maxChars: number): string[] {
  const words = str.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const word of words) {
    const next = cur ? `${cur} ${word}` : word;
    if (next.length > maxChars && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = next;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function LikertChart({
  items = FOLIO_DATA.likert,
  initialSort = 'original',
  revealed = true,
  showCaption = true,
}: LikertChartProps) {
  const [sortMode, setSortMode] = useState<LikertSortMode>(initialSort);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const w = useContainerWidth(hostRef, 540, 280);
  const reducedMotion = useReducedMotion();
  const { showTooltip, hideTooltip } = useTooltip();
  const uid = useId();

  const sorted = useMemo(() => {
    const list = [...items];
    if (sortMode === 'agree') {
      list.sort((a, b) => b.vals[3] + b.vals[4] - (a.vals[3] + a.vals[4]));
    }
    return list;
  }, [items, sortMode]);

  const isCompact = w < 460;
  const topPad = 8;
  const sidePad = isCompact ? 36 : 42;
  const chartW = w - sidePad * 2;
  const cx = w / 2;
  const pxPerPct = chartW / 160;
  const maxChars = Math.max(32, Math.floor(w / 6.8));

  const rowMetrics = useMemo(() => {
    let yCursor = topPad;
    return sorted.map((row) => {
      const lines = isCompact ? wrapWords(row.text, maxChars) : [row.text];
      const labelH = lines.length > 1 ? 34 : 20;
      const rH = labelH + 40;
      const yTop = yCursor;
      yCursor += rH;
      return { row, lines, labelH, rH, yTop };
    });
  }, [sorted, isCompact, maxChars]);

  const totalH =
    rowMetrics.length > 0
      ? rowMetrics[rowMetrics.length - 1].yTop +
        rowMetrics[rowMetrics.length - 1].rH +
        8
      : 100;

  return (
    <div>
      <div className="controls-row">
        <h3 className="h3-sub" style={{ fontSize: '15px' }}>
          Diverging Likert sentiment bars
        </h3>
        <SegmentedControl
          options={SORT_OPTIONS}
          value={sortMode}
          onChange={setSortMode}
          ariaLabel="Sort survey statements"
        />
      </div>

      <div ref={hostRef}>
        <div
          className="hm-ramp"
          style={{ marginTop: 0, marginBottom: 'var(--s-3)' }}
        >
          {LIKERT_CATS.map((c) => (
            <span className="hm-ramp-item" key={c.label}>
              <span className="hm-ramp-box" style={{ background: c.color }} />
              {c.label}
            </span>
          ))}
        </div>

        <svg
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          viewBox={`0 0 ${w} ${totalH}`}
          role="group"
          aria-labelledby={`${uid}-title ${uid}-desc`}
        >
          <title id={`${uid}-title`}>Diverging Likert sentiment distribution</title>
          <desc id={`${uid}-desc`}>
            Diverging stacked bar chart of 5 sample survey statements centred on the middle of
            neutral.
          </desc>

          <g>
            {rowMetrics.map(({ row, lines, labelH, yTop }, rIdx) => {
              const barY = yTop + labelH + 2;
              const barH = 22;
              const [sd, d, n, a, sa] = row.vals;
              const disNet = sd + d;
              const agrNet = a + sa;
              const leftStart = cx - (disNet + n / 2) * pxPerPct;
              let xCur = leftStart;

              const segs = row.vals.map((val, cIdx) => {
                const segW = val * pxPerPct;
                const x = xCur;
                xCur += segW;
                return { val, cIdx, x, segW };
              });
              const rightEnd = xCur;

              return (
                <g key={row.id}>
                  <text
                    x={0}
                    y={yTop + 14}
                    className="svg-label"
                    style={{ fontSize: isCompact ? '12px' : '12.5px' }}
                  >
                    {lines.length === 1
                      ? lines[0]
                      : lines.map((ln, li) => (
                          <tspan key={li} x={0} dy={li === 0 ? '0' : '15'}>
                            {ln}
                          </tspan>
                        ))}
                  </text>

                  <g
                    style={{
                      transformOrigin: `${cx}px ${barY + barH / 2}px`,
                      transform: `scaleX(${revealed ? 1 : 0})`,
                      transition: 'transform var(--d-3) var(--ease-out)',
                      transitionDelay: reducedMotion ? '0ms' : `${rIdx * 60}ms`,
                    }}
                  >
                    {segs.map(({ val, cIdx, x, segW }) => {
                      const info = {
                        cat: LIKERT_CATS[cIdx].label,
                        val: `${val} %`,
                        sub: `${row.text} (Net agree ${agrNet} %, disagree ${disNet} %)`,
                      };
                      return (
                        <rect
                          key={cIdx}
                          x={x}
                          y={barY}
                          width={segW}
                          height={barH}
                          fill={LIKERT_CATS[cIdx].color}
                          tabIndex={0}
                          role="img"
                          aria-label={`${row.text}: ${LIKERT_CATS[cIdx].label} ${val} percent`}
                          style={{ cursor: 'pointer' }}
                          onPointerEnter={(e) => showTooltip(e.currentTarget, info, e)}
                          onPointerMove={(e) => showTooltip(e.currentTarget, info, e)}
                          onPointerLeave={hideTooltip}
                          onFocus={(e) => showTooltip(e.currentTarget, info)}
                          onBlur={hideTooltip}
                        />
                      );
                    })}
                  </g>

                  <line
                    x1={cx}
                    x2={cx}
                    y1={barY - 3}
                    y2={barY + barH + 3}
                    stroke="var(--ink)"
                    strokeWidth={1.5}
                    style={{ pointerEvents: 'none' }}
                  />

                  <text
                    x={leftStart - 6}
                    y={barY + 15}
                    textAnchor="end"
                    className="svg-micro"
                    style={{ fill: 'var(--vermilion-ink)', fontWeight: 500 }}
                  >
                    {disNet}%
                  </text>
                  <text
                    x={rightEnd + 6}
                    y={barY + 15}
                    textAnchor="start"
                    className="svg-micro"
                    style={{ fill: 'var(--violet-ink)', fontWeight: 500 }}
                  >
                    {agrNet}%
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {showCaption ? (
        <FigureCaption
          fig="FIG. 08B"
          caption="Diverging 5-point Likert response bars (%) centred on neutral midpoint."
          columns={[
            { label: 'Statement', num: false },
            { label: 'SD (%)', num: true },
            { label: 'D (%)', num: true },
            { label: 'N (%)', num: true },
            { label: 'A (%)', num: true },
            { label: 'SA (%)', num: true },
          ]}
          rows={sorted.map((d) => [d.text, ...d.vals.map((v) => `${v} %`)])}
        />
      ) : null}
    </div>
  );
}
