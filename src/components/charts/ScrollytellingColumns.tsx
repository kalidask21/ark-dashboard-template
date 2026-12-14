'use client';

import React, { useId, useMemo, useRef, useState } from 'react';
import { FOLIO_DATA, fmt, scaleLinear } from '@/data/folioData';
import type { VolumeData, VolumeSeriesKey } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useContainerWidth, useReducedMotion } from '@/hooks/useChartLayout';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { FigureCaption } from '@/components/ui/FigureCaption';

export interface ScrollytellingColumnsProps {
  data?: VolumeData;
  stepHighlight?: number;
  initialMode?: 'abs' | 'share';
  revealed?: boolean;
  showCaption?: boolean;
}

const MODE_OPTIONS: { value: 'abs' | 'share'; label: string }[] = [
  { value: 'abs', label: 'Absolute' },
  { value: 'share', label: 'Share of total' },
];

export function ScrollytellingColumns({
  data = FOLIO_DATA.volume,
  stepHighlight = 0,
  initialMode = 'abs',
  revealed = true,
  showCaption = true,
}: ScrollytellingColumnsProps) {
  const { series, years } = data;
  const [activeKeys, setActiveKeys] = useState<Set<VolumeSeriesKey>>(
    () => new Set(series.map((s) => s.key))
  );
  const [mode, setMode] = useState<'abs' | 'share'>(initialMode);
  const [crosshairX, setCrosshairX] = useState<number | null>(null);

  const hostRef = useRef<HTMLDivElement | null>(null);
  const hitRefs = useRef<(SVGRectElement | null)[]>([]);
  const w = useContainerWidth(hostRef, 540, 280);
  const reducedMotion = useReducedMotion();
  const { showTooltip, hideTooltip } = useTooltip();
  const uid = useId();
  const patPrefix = uid.replace(/[^a-zA-Z0-9_-]/g, '');

  const toggleSeries = (key: VolumeSeriesKey) => {
    setActiveKeys((prev) => {
      if (prev.has(key) && prev.size === 1) return prev;
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const isSeriesHighlighted = (key: VolumeSeriesKey): boolean => {
    if (stepHighlight === 0) return key === 'loans';
    if (stepHighlight === 1) return key === 'scf';
    return true;
  };

  const h = 360;
  const padL = 48;
  const padR = w < 400 ? 18 : 12;
  const padT = 34;
  const padB = 44;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxVal =
    mode === 'share'
      ? 100
      : Math.max(
          100,
          ...years.map((yr) =>
            series
              .filter((s) => activeKeys.has(s.key))
              .reduce((a, s) => a + yr[s.key], 0)
          )
        );
  const yMax = mode === 'share' ? 100 : Math.ceil(maxVal / 500) * 500 || 500;
  const yScale = scaleLinear(0, yMax, padT + plotH, padT);
  const ticks =
    mode === 'share'
      ? [0, 25, 50, 75, 100]
      : [0, 500, 1000, 1500, 2000].filter((t) => t <= yMax + 100);

  const slotW = plotW / years.length;
  const barW = Math.max(18, Math.min(48, slotW * 0.68));
  const compact = slotW < 36;

  const tableRows = useMemo(
    () =>
      years.map((yr) => {
        const sum = series
          .filter((s) => activeKeys.has(s.key))
          .reduce((a, s) => a + yr[s.key], 0);
        return [
          yr.year,
          ...series.map((s) => (activeKeys.has(s.key) ? fmt(yr[s.key]) : '—')),
          fmt(sum),
        ];
      }),
    [years, series, activeKeys]
  );

  return (
    <div>
      <div className="controls-row">
        <div
          className="seg-group"
          style={{ gap: '6px' }}
          role="group"
          aria-label="Toggle data series"
        >
          {series.map((s) => {
            const pressed = activeKeys.has(s.key);
            return (
              <button
                key={s.key}
                type="button"
                className="legend-chip"
                aria-pressed={pressed}
                onClick={() => toggleSeries(s.key)}
              >
                <span className="legend-swatch" style={{ background: s.color }} />
                <span>{s.label}</span>
              </button>
            );
          })}
        </div>
        <SegmentedControl
          options={MODE_OPTIONS}
          value={mode}
          onChange={setMode}
          ariaLabel="Column display mode"
        />
      </div>

      <div ref={hostRef}>
        <svg
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          viewBox={`0 0 ${w} ${h}`}
          role="group"
          aria-labelledby={`${uid}-title ${uid}-desc`}
        >
          <title id={`${uid}-title`}>Stacked column scrollytelling chart, 2019 to 2026e</title>
          <desc id={`${uid}-desc`}>
            Interactive stacked column chart tracking sample volume growing from $214bn in 2019
            to $1,840bn projected in 2026.
          </desc>

          <defs>
            {series.map((s) => (
              <pattern
                key={s.key}
                id={`${patPrefix}-hatch-${s.key}`}
                width={6}
                height={6}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width={6} height={6} fill="var(--paper)" />
                <line x1={0} y1={0} x2={0} y2={6} stroke={s.color} strokeWidth={2} />
              </pattern>
            ))}
            <pattern
              id={`${patPrefix}-hatch-neutral`}
              width={6}
              height={6}
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width={6} height={6} fill="var(--paper)" />
              <line x1={0} y1={0} x2={0} y2={6} stroke="var(--neutral-data)" strokeWidth={2} />
            </pattern>
          </defs>

          <g>
            {ticks.map((t) => {
              const y = yScale(t);
              return (
                <g key={t}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={w - padR}
                    y2={y}
                    stroke={t === 0 ? 'var(--ink)' : 'var(--rule)'}
                    strokeWidth={t === 0 ? 1.5 : 1}
                  />
                  <text x={padL - 8} y={y + 4} textAnchor="end" className="svg-micro">
                    {mode === 'share' ? `${t}%` : `$${fmt(t)}bn`}
                  </text>
                </g>
              );
            })}
          </g>

          <g>
            {years.map((yr, idx) => {
              const cx = padL + slotW * idx + slotW / 2;
              const x = cx - barW / 2;
              const activeSeries = series.filter((s) => activeKeys.has(s.key));
              const activeSum = activeSeries.reduce((a, s) => a + yr[s.key], 0);
              const prevYr = idx > 0 ? years[idx - 1] : null;
              const prevSum = prevYr
                ? activeSeries.reduce((a, s) => a + prevYr[s.key], 0)
                : 0;
              const yoy = prevSum > 0 ? ((activeSum - prevSum) / prevSum) * 100 : null;
              const breakdown = activeSeries
                .map((s) => `${s.label.split(' ')[0]} $${yr[s.key]}bn`)
                .join(' · ');
              const info = {
                cat: `${yr.year}${yr.est ? ' (estimate)' : ''}${
                  yoy !== null
                    ? ` · YoY ${yoy >= 0 ? '+' : '−'}${fmt(Math.abs(yoy), 1)} %`
                    : ''
                }`,
                val: `$${fmt(activeSum)}bn`,
                sub: activeSeries.map((s) => `${s.label}: $${yr[s.key]}bn`).join(' | '),
              };

              let acc = 0;
              const segRects = activeSeries
                .filter((s) => yr[s.key] > 0)
                .map((s) => {
                  const raw = yr[s.key];
                  const val = mode === 'share' ? (activeSum > 0 ? (raw / activeSum) * 100 : 0) : raw;
                  const yTop = yScale(acc + val);
                  const yBot = yScale(acc);
                  const segH = Math.max(0, yBot - yTop);
                  acc += val;
                  const hi = isSeriesHighlighted(s.key);
                  const fill = yr.est
                    ? hi
                      ? `url(#${patPrefix}-hatch-${s.key})`
                      : `url(#${patPrefix}-hatch-neutral)`
                    : hi
                      ? s.color
                      : 'var(--neutral-data)';
                  return {
                    key: s.key,
                    yTop,
                    segH,
                    fill,
                    stroke: yr.est ? (hi ? s.color : 'var(--neutral-data)') : 'none',
                    strokeWidth: yr.est ? 1 : 0,
                  };
                });

              const topY = yScale(mode === 'share' ? 100 : activeSum);

              return (
                <g key={yr.year}>
                  <g
                    style={{
                      transformOrigin: `${cx}px ${padT + plotH}px`,
                      transform: `scaleY(${revealed ? 1 : 0})`,
                      transition: 'transform var(--d-3) var(--ease-out)',
                      transitionDelay: reducedMotion ? '0ms' : `${idx * 45}ms`,
                    }}
                  >
                    {segRects.map((sr) => (
                      <rect
                        key={sr.key}
                        x={x}
                        y={sr.yTop}
                        width={barW}
                        height={sr.segH}
                        fill={sr.fill}
                        stroke={sr.stroke}
                        strokeWidth={sr.strokeWidth}
                      />
                    ))}
                  </g>

                  <text
                    x={cx}
                    y={topY - 7}
                    textAnchor="middle"
                    className="svg-label"
                    style={{ fontSize: compact ? '10px' : '12px' }}
                  >
                    {mode === 'share' ? '100%' : fmt(activeSum)}
                  </text>

                  <text
                    x={cx}
                    y={padT + plotH + 18}
                    textAnchor="middle"
                    className="svg-micro"
                    style={compact ? { fontSize: '10px' } : undefined}
                  >
                    {compact ? `’${yr.year.slice(2)}` : yr.year}
                  </text>

                  {yr.est ? (
                    <text
                      x={compact ? Math.min(w - 2, x + barW + 2) : cx}
                      y={padT + plotH + 32}
                      textAnchor={compact ? 'end' : 'middle'}
                      className="svg-micro"
                      style={{
                        fill: 'var(--violet-ink)',
                        ...(compact ? { fontSize: '10px' } : {}),
                      }}
                    >
                      {compact ? 'est.' : 'estimate'}
                    </text>
                  ) : null}

                  <rect
                    ref={(el) => {
                      hitRefs.current[idx] = el;
                    }}
                    x={padL + slotW * idx}
                    y={padT}
                    width={slotW}
                    height={plotH}
                    fill="transparent"
                    tabIndex={0}
                    role="img"
                    aria-label={`${yr.year}: total $${fmt(activeSum)} billion. ${breakdown}${
                      yoy !== null
                        ? `. YoY ${yoy >= 0 ? '+' : '−'}${fmt(Math.abs(yoy), 1)} percent`
                        : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                    onPointerEnter={(e) => {
                      setCrosshairX(cx);
                      showTooltip(e.currentTarget, info, e);
                    }}
                    onPointerMove={(e) => showTooltip(e.currentTarget, info, e)}
                    onPointerLeave={() => {
                      setCrosshairX(null);
                      hideTooltip();
                    }}
                    onFocus={(e) => {
                      setCrosshairX(cx);
                      showTooltip(e.currentTarget, info);
                    }}
                    onBlur={() => {
                      setCrosshairX(null);
                      hideTooltip();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        hitRefs.current[(idx + 1) % years.length]?.focus();
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        hitRefs.current[(idx - 1 + years.length) % years.length]?.focus();
                      }
                    }}
                  />
                </g>
              );
            })}
          </g>

          <line
            x1={crosshairX ?? 0}
            x2={crosshairX ?? 0}
            y1={padT}
            y2={padT + plotH}
            stroke="var(--ink)"
            strokeWidth={1}
            strokeDasharray="3 3"
            style={{ opacity: crosshairX !== null ? 1 : 0, pointerEvents: 'none' }}
          />
        </svg>
      </div>

      {showCaption ? (
        <FigureCaption
          fig="FIG. 06"
          caption="Scrollytelling stacked columns ($bn) with toggleable series chips, absolute/share modes, and hatched forecast styling."
          columns={[
            { label: 'Year', num: false },
            ...series.map((s) => ({ label: `${s.label} ($bn)`, num: true })),
            { label: 'Total ($bn)', num: true },
          ]}
          rows={tableRows}
        />
      ) : null}
    </div>
  );
}
