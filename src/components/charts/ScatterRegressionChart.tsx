'use client';

import React, { useEffect, useId, useMemo, useRef, useState, useTransition } from 'react';
import { computeOLS, FOLIO_DATA, fmt, scaleLinear } from '@/data/folioData';
import type { OLSResult, PricingData, ScatterShape } from '@/types/folio';
import { computeRegressionAction } from '@/app/actions';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useContainerWidth } from '@/hooks/useChartLayout';
import { FigureCaption } from '@/components/ui/FigureCaption';

export interface ScatterRegressionChartProps {
  data?: PricingData;
  initialMinScore?: number;
  initialShowTrend?: boolean;
  onStatsChange?: (ols: OLSResult | null) => void;
  showCaption?: boolean;
  showInlineReadout?: boolean;
  useServerRegression?: boolean;
}

function renderShape(
  shape: ScatterShape,
  cx: number,
  cy: number,
  color: string,
  active: boolean
) {
  const fill =
    shape === 'hollow' ? 'var(--paper)' : active ? color : 'var(--neutral-data)';
  const stroke =
    shape === 'hollow'
      ? active
        ? 'var(--ink-3)'
        : 'var(--neutral-data)'
      : 'none';

  if (shape === 'circle' || shape === 'hollow') {
    return (
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill={fill}
        stroke={stroke}
        strokeWidth={shape === 'hollow' ? 2 : 0}
      />
    );
  }
  if (shape === 'square') {
    return <rect x={cx - 5} y={cy - 5} width={10} height={10} fill={fill} />;
  }
  if (shape === 'triangle') {
    return (
      <polygon
        points={`${cx},${cy - 6} ${cx + 5.5},${cy + 4.5} ${cx - 5.5},${cy + 4.5}`}
        fill={fill}
      />
    );
  }
  return (
    <polygon
      points={`${cx},${cy - 6} ${cx + 6},${cy} ${cx},${cy + 6} ${cx - 6},${cy}`}
      fill={fill}
    />
  );
}

export function ScatterRegressionChart({
  data = FOLIO_DATA.pricing,
  initialMinScore = 0,
  initialShowTrend = true,
  onStatsChange,
  showCaption = true,
  showInlineReadout = false,
  useServerRegression = true,
}: ScatterRegressionChartProps) {
  const { sectors, deals } = data;
  const [activeSectors, setActiveSectors] = useState<Set<string>>(
    () => new Set(sectors.map((s) => s.name))
  );
  const [minScore, setMinScore] = useState(initialMinScore);
  const [showTrend, setShowTrend] = useState(initialShowTrend);
  const [serverOls, setServerOls] = useState<OLSResult | null>(null);
  const [, startTransition] = useTransition();

  const hostRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Map<number, SVGGElement>>(new Map());
  const w = useContainerWidth(hostRef, 540, 280);
  const { showTooltip, hideTooltip } = useTooltip();
  const uid = useId();

  const sectorMap = useMemo(
    () => Object.fromEntries(sectors.map((s) => [s.name, s])),
    [sectors]
  );

  const visibleDeals = useMemo(
    () => deals.filter((d) => activeSectors.has(d.sector) && d.score >= minScore),
    [deals, activeSectors, minScore]
  );

  const localOls = useMemo(() => computeOLS(visibleDeals), [visibleDeals]);
  const ols = serverOls ?? localOls;

  // Keep server regression synchronized via Next.js Server Action
  useEffect(() => {
    if (!useServerRegression || data !== FOLIO_DATA.pricing) {
      setServerOls(null);
      return;
    }
    let cancelled = false;
    startTransition(() => {
      void computeRegressionAction({
        activeSectors: Array.from(activeSectors),
        minScore,
      })
        .then((res) => {
          if (!cancelled) setServerOls(res);
        })
        .catch(() => {
          // Graceful local OLS fallback when rendered outside Next.js server (e.g. standalone Storybook)
        });
    });
    return () => {
      cancelled = true;
    };
  }, [activeSectors, minScore, useServerRegression, data]);

  useEffect(() => {
    onStatsChange?.(ols);
  }, [ols, onStatsChange]);

  const toggleSector = (name: string) => {
    setActiveSectors((prev) => {
      if (prev.has(name) && prev.size === 1) return prev;
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const h = 360;
  const padL = 48;
  const padR = 18;
  const padT = 20;
  const padB = 40;
  const xScale = scaleLinear(0, 100, padL, w - padR);
  const yScale = scaleLinear(80, 230, h - padB, padT);

  const trendCoords = useMemo(() => {
    if (!ols || !showTrend || visibleDeals.length < 2) return null;
    const xs = visibleDeals.map((d) => d.score);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    return {
      x1: xScale(x0),
      y1: yScale(ols.slope * x0 + ols.intercept),
      x2: xScale(x1),
      y2: yScale(ols.slope * x1 + ols.intercept),
    };
  }, [ols, showTrend, visibleDeals, xScale, yScale]);

  const activeCoords = useMemo(
    () =>
      visibleDeals.map((d) => ({
        id: d.id,
        cx: xScale(d.score),
        cy: yScale(d.bps),
      })),
    [visibleDeals, xScale, yScale]
  );

  return (
    <div>
      <div className="controls-row">
        <span className="h3-sub" style={{ fontSize: '15px' }}>
          Cost index (y) vs readiness score (x), {deals.length} sample records
        </span>
      </div>

      <div className="controls-row">
        <div className="seg-group" role="group" aria-label="Toggle category series">
          {sectors.map((s) => {
            const pressed = activeSectors.has(s.name);
            const swatchCls =
              s.shape === 'hollow'
                ? 'legend-swatch legend-swatch--hollow'
                : s.name === 'SaaS'
                  ? 'legend-swatch legend-swatch--ink'
                  : 'legend-swatch';
            return (
              <button
                key={s.name}
                type="button"
                className="seg-btn"
                aria-pressed={pressed}
                onClick={() => toggleSector(s.name)}
              >
                <span
                  className={swatchCls}
                  style={{
                    background: s.shape === 'hollow' ? 'transparent' : s.color,
                    border: s.shape === 'hollow' ? '2px solid var(--ink-3)' : 'none',
                    borderRadius:
                      s.shape === 'circle' || s.shape === 'hollow' ? '50%' : '0',
                  }}
                />
                <span>{s.name}</span>
              </button>
            );
          })}
        </div>

        <label className="range-control" htmlFor={`${uid}-minScore`}>
          <span>
            Min score <strong className="num">{minScore}</strong>
          </span>
          <input
            type="range"
            id={`${uid}-minScore`}
            min={0}
            max={90}
            step={5}
            value={minScore}
            onChange={(e) => setMinScore(parseInt(e.target.value, 10))}
          />
        </label>

        <label className="check-control" htmlFor={`${uid}-trendToggle`}>
          <input
            type="checkbox"
            id={`${uid}-trendToggle`}
            checked={showTrend}
            onChange={(e) => setShowTrend(e.target.checked)}
          />
          <span>Show trend line</span>
        </label>
      </div>

      {showInlineReadout ? (
        <div
          style={{
            marginBottom: 'var(--s-4)',
            paddingBottom: 'var(--s-3)',
            borderBottom: '1px solid var(--rule)',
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
              {ols
                ? `${ols.slope <= 0 ? '−' : '+'}${fmt(Math.abs(ols.slope), 1)} pts per index point`
                : 'Insufficient points'}
            </span>
          </div>
          <div>
            <span className="micro-upper" style={{ display: 'block', marginBottom: '4px' }}>
              Fit
            </span>
            <span className="h3-sub num">
              {ols ? `R² ${fmt(ols.r2, 2)}` : 'R² —'}
            </span>
          </div>
        </div>
      ) : null}

      <div ref={hostRef}>
        <svg
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          viewBox={`0 0 ${w} ${h}`}
          role="group"
          aria-labelledby={`${uid}-title ${uid}-desc`}
        >
          <title id={`${uid}-title`}>Cost index vs readiness score scatter plot</title>
          <desc id={`${uid}-desc`}>
            Interactive scatter plot of 30 sample observations across 5 categories with live
            OLS linear regression line.
          </desc>

          <g>
            {[80, 110, 140, 170, 200, 230].map((tick) => {
              const y = yScale(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={w - padR}
                    y2={y}
                    stroke={tick === 80 ? 'var(--ink)' : 'var(--rule)'}
                    strokeWidth={tick === 80 ? 1.5 : 1}
                  />
                  <text x={padL - 8} y={y + 4} textAnchor="end" className="svg-micro">
                    {tick}
                  </text>
                </g>
              );
            })}
            {[0, 20, 40, 60, 80, 100].map((tick) => {
              const x = xScale(tick);
              return (
                <g key={tick}>
                  <line
                    x1={x}
                    y1={padT}
                    x2={x}
                    y2={h - padB}
                    stroke={tick === 0 ? 'var(--ink)' : 'var(--rule)'}
                    strokeWidth={tick === 0 ? 1.5 : 1}
                  />
                  <text x={x} y={h - 22} textAnchor="middle" className="svg-micro">
                    {tick}
                  </text>
                </g>
              );
            })}
            <text x={padL} y={12} className="svg-micro">
              Cost index
            </text>
            <text x={w - padR} y={h - 4} textAnchor="end" className="svg-micro">
              Readiness score →
            </text>
          </g>

          <line
            x1={trendCoords?.x1 ?? 0}
            y1={trendCoords?.y1 ?? 0}
            x2={trendCoords?.x2 ?? 0}
            y2={trendCoords?.y2 ?? 0}
            stroke="var(--ink)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            style={{
              opacity: trendCoords ? 1 : 0,
              transition: 'opacity 180ms var(--ease-std)',
            }}
          />

          <g>
            {deals.map((d) => {
              const cx = xScale(d.score);
              const cy = yScale(d.bps);
              const active = activeSectors.has(d.sector) && d.score >= minScore;
              const spec = sectorMap[d.sector] ?? sectors[0];
              const info = {
                cat: `Point ${d.id} · ${d.sector}`,
                val: `Index ${d.bps}`,
                sub: `Readiness score: ${d.score}${active ? '' : ' (filtered out)'}`,
              };

              return (
                <g
                  key={d.id}
                  ref={(el) => {
                    if (el) nodeRefs.current.set(d.id, el);
                    else nodeRefs.current.delete(d.id);
                  }}
                  style={{ opacity: active ? 1 : 0.4, cursor: 'pointer' }}
                  tabIndex={active ? 0 : -1}
                  role="img"
                  aria-label={`Point ${d.id}, ${d.sector}: readiness score ${d.score}, cost index ${d.bps}`}
                  onPointerEnter={(e) => showTooltip(e.currentTarget, info, e)}
                  onPointerMove={(e) => showTooltip(e.currentTarget, info, e)}
                  onPointerLeave={hideTooltip}
                  onFocus={(e) => showTooltip(e.currentTarget, info)}
                  onBlur={hideTooltip}
                  onKeyDown={(e) => {
                    if (!active) return;
                    let dirX = 0;
                    let dirY = 0;
                    if (e.key === 'ArrowRight') dirX = 1;
                    else if (e.key === 'ArrowLeft') dirX = -1;
                    else if (e.key === 'ArrowDown') dirY = 1;
                    else if (e.key === 'ArrowUp') dirY = -1;
                    else return;
                    e.preventDefault();
                    let bestId: number | null = null;
                    let bestScore = Infinity;
                    for (const cand of activeCoords) {
                      if (cand.id === d.id) continue;
                      const dx = cand.cx - cx;
                      const dy = cand.cy - cy;
                      const proj = dx * dirX + dy * dirY;
                      if (proj <= 1) continue;
                      const perp = Math.abs(dx * dirY - dy * dirX);
                      const dist = proj + perp * 1.8;
                      if (dist < bestScore) {
                        bestScore = dist;
                        bestId = cand.id;
                      }
                    }
                    if (bestId !== null) nodeRefs.current.get(bestId)?.focus();
                  }}
                >
                  <circle cx={cx} cy={cy} r={12} fill="transparent" />
                  {renderShape(spec.shape, cx, cy, spec.color, active)}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {showCaption ? (
        <FigureCaption
          fig="FIG. 09"
          caption="Sample cost index (y) plotted against readiness score (x) across 30 points with live OLS trend line."
          columns={[
            { label: 'Record', num: false },
            { label: 'Category', num: false },
            { label: 'Readiness score', num: true },
            { label: 'Cost index', num: true },
          ]}
          rows={visibleDeals.map((d) => [
            `Point ${d.id}`,
            d.sector,
            String(d.score),
            String(d.bps),
          ])}
        />
      ) : null}
    </div>
  );
}
