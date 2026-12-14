'use client';

import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { FOLIO_DATA, scaleLinear } from '@/data/folioData';
import type { RegulationEvent, RegulationPoint } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useContainerWidth, useReducedMotion } from '@/hooks/useChartLayout';
import { FigureCaption } from '@/components/ui/FigureCaption';

export interface TimelineExplorerProps {
  lineData?: RegulationPoint[];
  events?: RegulationEvent[];
  activeEventIndex?: number;
  onSelectEvent?: (index: number) => void;
  scrollProgress?: number;
  showCaption?: boolean;
  showInlineDetail?: boolean;
}

const TIER_MAP = [0, 1, 0, 2, 1, 2, 0];

export function TimelineExplorer({
  lineData = FOLIO_DATA.regulationLine,
  events = FOLIO_DATA.regulationEvents,
  activeEventIndex,
  onSelectEvent,
  scrollProgress = 1,
  showCaption = true,
  showInlineDetail = false,
}: TimelineExplorerProps) {
  const [internalIdx, setInternalIdx] = useState(1);
  const activeIdx = activeEventIndex ?? internalIdx;
  const selectEvent = (idx: number) => {
    setInternalIdx(idx);
    onSelectEvent?.(idx);
  };

  const hostRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const tlBtnRefs = useRef<(SVGGElement | null)[]>([]);
  const mobileBtnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pathLen, setPathLen] = useState(500);
  const w = useContainerWidth(hostRef, 540, 280);
  const reducedMotion = useReducedMotion();
  const { showTooltip, hideTooltip } = useTooltip();
  const uid = useId();

  const h = 260;
  const padL = 36;
  const padR = w < 420 ? 58 : 54;
  const padT = 24;
  const padB = 30;
  const xScale = scaleLinear(2021, 2026.2, padL, w - padR);
  const yScale = scaleLinear(0, 60, h - padB, padT);

  const pts = lineData.map((d) => ({ x: xScale(d.year), y: yScale(d.value), d }));
  const dStr = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  useLayoutEffect(() => {
    if (pathRef.current) {
      const len = pathRef.current.getTotalLength();
      if (len > 0) setPathLen(len);
    }
  }, [dStr]);

  // Keep local state in sync when controlled
  useEffect(() => {
    if (typeof activeEventIndex === 'number') {
      setInternalIdx(activeEventIndex);
    }
  }, [activeEventIndex]);

  const progress = reducedMotion ? 1 : Math.max(0, Math.min(1, scrollProgress));
  const compactTl = w < 560;
  const activeEvent = events[activeIdx] ?? events[0];

  return (
    <div>
      <h3 className="h3-sub" style={{ fontSize: '15px', marginBottom: 'var(--s-3)' }}>
        % sample adoption trajectory paired with milestone markers
      </h3>

      <div ref={hostRef}>
        <svg
          style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
          viewBox={`0 0 ${w} ${h}`}
          role="group"
          aria-labelledby={`${uid}-title ${uid}-desc`}
        >
          <title id={`${uid}-title`}>Sample adoption trend, 2021 to 2026</title>
          <desc id={`${uid}-desc`}>
            Scroll-drawn line chart tracking sample adoption rising from 23% in 2021 to 55% in
            2026.
          </desc>

          <g>
            {[0, 15, 30, 45, 60].map((tick) => {
              const y = yScale(tick);
              return (
                <g key={tick}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={w - padR}
                    y2={y}
                    stroke={tick === 0 ? 'var(--ink)' : 'var(--rule)'}
                    strokeWidth={tick === 0 ? 1.5 : 1}
                  />
                  <text x={padL - 8} y={y + 4} textAnchor="end" className="svg-micro">
                    {tick}%
                  </text>
                </g>
              );
            })}
            {pts.map((p) => (
              <text
                key={p.d.year}
                x={p.x}
                y={h - 8}
                textAnchor="middle"
                className="svg-micro"
              >
                {p.d.year}
              </text>
            ))}
          </g>

          <g>
            <path
              ref={pathRef}
              d={dStr}
              fill="none"
              stroke="var(--violet)"
              strokeWidth={2}
              style={{
                strokeDasharray: String(pathLen),
                strokeDashoffset: String(pathLen * (1 - progress)),
              }}
            />
          </g>

          <g>
            {pts.map((p, idx) => {
              const frac = idx / Math.max(1, pts.length - 1);
              const vis = progress >= frac - 0.03 ? 1 : 0;
              const info = {
                cat: 'Sample adoption trend',
                val: `${p.d.value} %`,
                sub: `Year ${p.d.year}`,
              };
              return (
                <g key={p.d.year}>
                  <rect
                    x={p.x - 3}
                    y={p.y - 3}
                    width={6}
                    height={6}
                    fill="var(--violet)"
                    tabIndex={0}
                    role="img"
                    aria-label={`${p.d.year}: ${p.d.value} percent sample adoption`}
                    style={{
                      cursor: 'pointer',
                      opacity: vis,
                      transition: 'opacity 180ms var(--ease-out)',
                    }}
                    onPointerEnter={(e) => showTooltip(e.currentTarget, info, e)}
                    onPointerMove={(e) => showTooltip(e.currentTarget, info, e)}
                    onPointerLeave={hideTooltip}
                    onFocus={(e) => showTooltip(e.currentTarget, info)}
                    onBlur={hideTooltip}
                  />
                  {idx === pts.length - 1 ? (
                    <text
                      x={p.x + 10}
                      y={p.y + 6}
                      style={{
                        fontSize: w < 400 ? '20px' : '24px',
                        fontWeight: 500,
                        letterSpacing: '-0.015em',
                        fill: 'var(--ink)',
                        opacity: vis,
                        transition: 'opacity 200ms',
                      }}
                    >
                      {p.d.value} %
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      <div className="timeline-axis-wrap">
        {compactTl ? (
          <>
            <svg
              style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
              viewBox={`0 0 ${w} 34`}
              role="group"
              aria-label="Sample milestones 2021 to 2026"
            >
              <line
                x1={padL}
                y1={16}
                x2={w - padR}
                y2={16}
                stroke="var(--ink)"
                strokeWidth={1.5}
              />
              {events.map((ev, idx) => {
                const x = xScale(ev.pos);
                const isAct = idx === activeIdx;
                return (
                  <g
                    key={ev.id}
                    role="button"
                    tabIndex={isAct ? 0 : -1}
                    aria-pressed={isAct}
                    aria-label={`${ev.date}: ${ev.title}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => selectEvent(idx)}
                    onFocus={() => selectEvent(idx)}
                  >
                    <rect x={x - 10} y={4} width={20} height={24} fill="transparent" />
                    <rect
                      x={x - 5}
                      y={11}
                      width={10}
                      height={10}
                      fill={isAct ? 'var(--vermilion)' : 'var(--ink)'}
                    />
                  </g>
                );
              })}
            </svg>

            <div
              className="tl-mobile-list"
              role="group"
              aria-label="Sample milestones 2021 to 2026"
            >
              {events.map((ev, idx) => (
                <button
                  key={ev.id}
                  ref={(el) => {
                    mobileBtnRefs.current[idx] = el;
                  }}
                  type="button"
                  className="tl-mobile-btn"
                  aria-pressed={idx === activeIdx}
                  onClick={() => selectEvent(idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
                      e.preventDefault();
                      const next = (idx + 1) % events.length;
                      selectEvent(next);
                      mobileBtnRefs.current[next]?.focus();
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      const prev = (idx - 1 + events.length) % events.length;
                      selectEvent(prev);
                      mobileBtnRefs.current[prev]?.focus();
                    }
                  }}
                >
                  <span className="tl-mobile-sq" aria-hidden="true" />
                  <span className="tl-mobile-date">{ev.date}</span>
                  <span className="tl-mobile-title">{ev.short}</span>
                </button>
              ))}
            </div>
          </>
        ) : (
          <svg
            style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
            viewBox={`0 0 ${w} 166`}
            role="group"
            aria-label="Sample milestones 2021 to 2026"
          >
            <line
              x1={padL}
              y1={18}
              x2={w - padR}
              y2={18}
              stroke="var(--ink)"
              strokeWidth={1.5}
            />
            {events.map((ev, idx) => {
              const x = xScale(ev.pos);
              const stack = TIER_MAP[idx % TIER_MAP.length] ?? 0;
              const tickY = 18 + stack * 48;
              const isAct = idx === activeIdx;
              const anchor: 'start' | 'middle' | 'end' =
                ev.pos > 2025 ? 'end' : ev.pos < 2022 ? 'start' : 'middle';
              const tx = anchor === 'start' ? x - 6 : anchor === 'end' ? x + 6 : x;

              return (
                <g key={ev.id}>
                  {stack > 0 ? (
                    <line
                      x1={x}
                      y1={18}
                      x2={x}
                      y2={tickY}
                      stroke="var(--rule)"
                      strokeWidth={1}
                    />
                  ) : null}
                  <g
                    ref={(el) => {
                      tlBtnRefs.current[idx] = el;
                    }}
                    role="button"
                    tabIndex={isAct ? 0 : -1}
                    aria-pressed={isAct}
                    aria-label={`${ev.date}: ${ev.title}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => selectEvent(idx)}
                    onFocus={() => selectEvent(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') {
                        e.preventDefault();
                        const next = (idx + 1) % events.length;
                        selectEvent(next);
                        tlBtnRefs.current[next]?.focus();
                      } else if (e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const prev = (idx - 1 + events.length) % events.length;
                        selectEvent(prev);
                        tlBtnRefs.current[prev]?.focus();
                      } else if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectEvent(idx);
                      }
                    }}
                  >
                    <rect
                      x={x - 12}
                      y={tickY - 12}
                      width={24}
                      height={24}
                      fill="transparent"
                    />
                    <rect
                      x={x - 6}
                      y={tickY - 6}
                      width={12}
                      height={12}
                      fill={isAct ? 'var(--vermilion)' : 'var(--ink)'}
                    />
                    <text
                      x={tx}
                      y={tickY + 20}
                      textAnchor={anchor}
                      className="svg-micro"
                    >
                      {ev.date}
                    </text>
                    <text
                      x={tx}
                      y={tickY + 34}
                      textAnchor={anchor}
                      style={{ fontSize: '11px', fontWeight: 500, fill: 'var(--ink)' }}
                    >
                      {ev.short}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {showInlineDetail && activeEvent ? (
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

      {showCaption ? (
        <FigureCaption
          fig="FIG. 05"
          caption="Scroll-scrubbed SVG line trajectory paired with a keyboard-accessible milestone timeline (2021–2026)."
          columns={[
            { label: 'Year', num: false },
            { label: 'Sample trajectory (%)', num: true },
          ]}
          rows={lineData.map((d) => [String(d.year), `${d.value} %`])}
        />
      ) : null}
    </div>
  );
}
