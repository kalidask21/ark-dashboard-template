'use client';

import React, { useId, useRef } from 'react';
import { FOLIO_DATA } from '@/data/folioData';
import type { SampleFunctionItem } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useContainerWidth } from '@/hooks/useChartLayout';
import { FigureCaption } from '@/components/ui/FigureCaption';

export interface StackedBarChartProps {
  items?: SampleFunctionItem[];
  revealed?: boolean;
  showCaption?: boolean;
}

export function StackedBarChart({
  items = FOLIO_DATA.sampleFunction,
  revealed = true,
  showCaption = true,
}: StackedBarChartProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const w = useContainerWidth(hostRef, 500, 260);
  const { showTooltip, hideTooltip } = useTooltip();
  const uid = useId();

  const compact = w < 440;
  const h = compact ? 48 : 112;
  const barTop = compact ? 0 : 52;
  const barH = 48;

  let xCursor = 0;
  const segments = items.map((seg, idx) => {
    const segW = (seg.value / 100) * w;
    const x = xCursor;
    xCursor += segW;
    const cx = x + segW / 2;
    const stagger = idx === 4 ? 14 : idx === 3 ? 28 : 26;
    const anchor: 'start' | 'middle' | 'end' =
      idx >= 3 ? 'end' : idx === 0 ? 'start' : 'middle';
    const lx = idx === 0 ? x : idx >= 3 ? Math.min(w, x + segW) : cx;
    return { seg, idx, x, segW, cx, stagger, anchor, lx };
  });

  return (
    <div>
      <div ref={hostRef}>
        <svg
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          viewBox={`0 0 ${w} ${h}`}
          role="group"
          aria-labelledby={`${uid}-title ${uid}-desc`}
        >
          <title id={`${uid}-title`}>Composition by category</title>
          <desc id={`${uid}-desc`}>
            Horizontal 100% stacked bar:{' '}
            {items.map((i) => `${i.name} ${i.value}%`).join(', ')}.
          </desc>
          <g
            style={{
              transformOrigin: `0px ${barTop + barH / 2}px`,
              transform: `scaleX(${revealed ? 1 : 0})`,
              transition: 'transform var(--d-3) var(--ease-out)',
            }}
          >
            {segments.map(({ seg, idx, x, segW, cx, stagger, anchor, lx }) => {
              const info = {
                cat: 'Category share',
                val: `${seg.value} %`,
                sub: seg.name,
              };
              return (
                <g key={`${seg.name}-${idx}`}>
                  <rect
                    x={x}
                    y={barTop}
                    width={segW}
                    height={barH}
                    fill={seg.color}
                    tabIndex={0}
                    role="img"
                    aria-label={`${seg.name}: ${seg.value} percent of sample`}
                    style={{ cursor: 'pointer' }}
                    onPointerEnter={(e) => showTooltip(e.currentTarget, info, e)}
                    onPointerMove={(e) => showTooltip(e.currentTarget, info, e)}
                    onPointerLeave={hideTooltip}
                    onFocus={(e) => showTooltip(e.currentTarget, info)}
                    onBlur={hideTooltip}
                  />
                  {segW >= (compact ? 32 : 48) ? (
                    <text
                      x={x + (compact ? 5 : 8)}
                      y={barTop + 30}
                      style={{
                        fill: seg.text,
                        fontSize: compact ? '11.5px' : '13px',
                        fontWeight: 500,
                        pointerEvents: 'none',
                      }}
                    >
                      {compact ? `${seg.value}%` : `${seg.value} %`}
                    </text>
                  ) : null}
                  {!compact ? (
                    <>
                      <line
                        x1={cx}
                        y1={barTop}
                        x2={cx}
                        y2={stagger + 4}
                        stroke="var(--ink-3)"
                        strokeWidth={1}
                      />
                      <text
                        x={lx}
                        y={stagger}
                        textAnchor={anchor}
                        className="svg-micro"
                      >
                        {segW >= 48 ? seg.name : `${seg.name} ${seg.value}%`}
                      </text>
                    </>
                  ) : null}
                </g>
              );
            })}
          </g>
        </svg>

        {compact ? (
          <div className="hm-ramp" style={{ marginTop: 'var(--s-3)' }}>
            {items.map((seg) => (
              <span className="hm-ramp-item" key={seg.name}>
                <span
                  className="hm-ramp-box"
                  style={{ background: seg.color, width: '10px', height: '10px' }}
                />
                {seg.name} {seg.value}%
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {showCaption ? (
        <FigureCaption
          fig="FIG. 02A"
          caption="Proportional category breakdown across 412 sample records rendered as a 100% stacked bar."
          columns={[
            { label: 'Category', num: false },
            { label: 'Share (%)', num: true },
          ]}
          rows={items.map((i) => [i.name, `${i.value} %`])}
        />
      ) : null}
    </div>
  );
}
