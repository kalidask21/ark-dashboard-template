'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import { FOLIO_DATA } from '@/data/folioData';
import type { WaffleSegmentKey, WaffleSplit } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useReducedMotion } from '@/hooks/useChartLayout';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { FigureCaption } from '@/components/ui/FigureCaption';

export interface WaffleChartProps {
  data?: Record<WaffleSegmentKey, WaffleSplit>;
  initialSegment?: WaffleSegmentKey;
  showCaption?: boolean;
}

const SEG_OPTIONS: { value: WaffleSegmentKey; label: string }[] = [
  { value: 'All', label: 'All segments' },
  { value: 'Small', label: 'Small' },
  { value: 'Mid-market', label: 'Mid-market' },
  { value: 'Enterprise', label: 'Enterprise' },
];

export function WaffleChart({
  data = FOLIO_DATA.waffle,
  initialSegment = 'All',
  showCaption = true,
}: WaffleChartProps) {
  const [segment, setSegment] = useState<WaffleSegmentKey>(initialSegment);
  const [displayedStat, setDisplayedStat] = useState<number>(data[initialSegment].verified);
  const [exitingStat, setExitingStat] = useState<number | null>(null);
  const [entering, setEntering] = useState(false);

  const reducedMotion = useReducedMotion();
  const { showTooltip, hideTooltip } = useTooltip();
  const uid = useId();
  const hatchId = `${uid.replace(/[^a-zA-Z0-9_-]/g, '')}-waffle-hatch`;

  const current = data[segment];

  useEffect(() => {
    const nextVal = current.verified;
    if (nextVal === displayedStat) return;
    if (reducedMotion) {
      setDisplayedStat(nextVal);
      setExitingStat(null);
      return;
    }
    setExitingStat(displayedStat);
    setDisplayedStat(nextVal);
    setEntering(true);
    const raf = requestAnimationFrame(() => setEntering(false));
    const timer = window.setTimeout(() => setExitingStat(null), 620);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [current.verified, displayedStat, reducedMotion]);

  const cellSize = 20;
  const gap = 4;
  const step = cellSize + gap;
  const gridSize = 10 * step - gap;

  const cells = useMemo(() => {
    const list: { idx: number; x: number; y: number }[] = [];
    for (let c = 0; c < 10; c++) {
      for (let r = 0; r < 10; r++) {
        const yRow = 9 - r; // bottom-left origin
        list.push({ idx: c * 10 + r, x: c * step, y: yRow * step });
      }
    }
    return list;
  }, [step]);

  const summaryInfo = {
    cat: `${segment} segment`,
    val: `${current.verified} / 100 verified`,
    sub: `${current.estimated} estimated/proxy · ${current.none} unverified`,
  };

  return (
    <div>
      <div className="controls-row">
        <h3 className="h3-sub" style={{ fontSize: '15px' }}>
          10×10 proportion waffle chart
        </h3>
        <SegmentedControl
          options={SEG_OPTIONS}
          value={segment}
          onChange={setSegment}
          ariaLabel="Filter waffle segment"
        />
      </div>

      <div className="waffle-stage">
        <div>
          <svg
            style={{
              width: '100%',
              maxWidth: '260px',
              height: 'auto',
              display: 'block',
              overflow: 'visible',
            }}
            viewBox={`0 0 ${gridSize} ${gridSize}`}
            role="group"
            aria-labelledby={`${uid}-title ${uid}-desc`}
          >
            <title id={`${uid}-title`}>10x10 proportion waffle chart</title>
            <desc id={`${uid}-desc`}>
              10 by 10 waffle chart of 100 units split into verified, estimated/proxy and
              unverified segments.
            </desc>

            <defs>
              <pattern
                id={hatchId}
                width={5}
                height={5}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width={5} height={5} fill="var(--paper)" />
                <line x1={0} y1={0} x2={0} y2={5} stroke="var(--violet)" strokeWidth={2} />
              </pattern>
            </defs>

            <g>
              {cells.map((cell) => {
                const isVerified = cell.idx < current.verified;
                const isEstimated =
                  !isVerified && cell.idx < current.verified + current.estimated;
                const fill = isVerified
                  ? 'var(--violet)'
                  : isEstimated
                    ? `url(#${hatchId})`
                    : 'var(--paper)';
                const stroke =
                  isVerified || isEstimated ? 'var(--violet)' : 'var(--ink-3)';
                return (
                  <rect
                    key={cell.idx}
                    x={cell.x}
                    y={cell.y}
                    width={cellSize}
                    height={cellSize}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={1}
                    style={{
                      transition: 'fill 120ms linear, stroke 120ms linear',
                      transitionDelay: reducedMotion ? '0ms' : `${cell.idx * 4}ms`,
                    }}
                  />
                );
              })}
            </g>

            <rect
              x={0}
              y={0}
              width={gridSize}
              height={gridSize}
              fill="transparent"
              tabIndex={0}
              role="img"
              aria-label={`${segment} segment: ${current.verified} verified, ${current.estimated} estimated or proxy, ${current.none} unverified per 100 records`}
              style={{ cursor: 'pointer' }}
              onPointerEnter={(e) => showTooltip(e.currentTarget, summaryInfo, e)}
              onPointerMove={(e) => showTooltip(e.currentTarget, summaryInfo, e)}
              onPointerLeave={hideTooltip}
              onFocus={(e) => showTooltip(e.currentTarget, summaryInfo)}
              onBlur={hideTooltip}
            />
          </svg>

          <div className="hm-ramp">
            <span className="hm-ramp-item">
              <span
                className="hm-ramp-box"
                style={{
                  background: 'var(--violet)',
                  border: '1px solid var(--violet)',
                  width: '12px',
                  height: '12px',
                }}
              />
              Verified {current.verified}
            </span>
            <span className="hm-ramp-item">
              <svg width={12} height={12} viewBox="0 0 12 12" aria-hidden="true">
                <rect
                  x={0.5}
                  y={0.5}
                  width={11}
                  height={11}
                  fill="var(--paper)"
                  stroke="var(--violet)"
                  strokeWidth={1}
                />
                <line x1={0} y1={6} x2={6} y2={0} stroke="var(--violet)" strokeWidth={1.5} />
                <line x1={0} y1={12} x2={12} y2={0} stroke="var(--violet)" strokeWidth={1.5} />
                <line x1={6} y1={12} x2={12} y2={6} stroke="var(--violet)" strokeWidth={1.5} />
              </svg>
              Estimated / proxy {current.estimated}
            </span>
            <span className="hm-ramp-item">
              <span
                className="hm-ramp-box"
                style={{
                  background: 'var(--paper)',
                  border: '1px solid var(--ink-3)',
                  width: '12px',
                  height: '12px',
                }}
              />
              Unverified {current.none}
            </span>
          </div>
        </div>

        <div className="waffle-stat-box">
          <div className="waffle-rot-frame">
            <div className="rot-num-anchor">
              {exitingStat !== null ? (
                <span className="rot-num-text is-exiting" aria-hidden="true">
                  {exitingStat}
                </span>
              ) : null}
              <span
                className={`rot-num-text ${entering ? 'is-entering' : 'is-active'}`}
              >
                {displayedStat}
              </span>
            </div>
          </div>
          <p className="fig-text" style={{ maxWidth: '20ch' }}>
            in 100 sample records meet full verification criteria
          </p>
        </div>
      </div>

      {showCaption ? (
        <FigureCaption
          fig="FIG. 08A"
          caption="10×10 waffle lattice showing verified, estimated/proxy and unverified ratios per 100 sample records."
          columns={[
            { label: 'Segment', num: false },
            { label: 'Verified (%)', num: true },
            { label: 'Estimated / proxy (%)', num: true },
            { label: 'Unverified (%)', num: true },
          ]}
          rows={Object.entries(data).map(([k, v]) => [
            k,
            `${v.verified} %`,
            `${v.estimated} %`,
            `${v.none} %`,
          ])}
        />
      ) : null}
    </div>
  );
}
