'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { TooltipData } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useReducedMotion } from '@/hooks/useChartLayout';

export interface RotatedNumeralBarsProps {
  labels: string[];
  values: number[];
  colors: string[];
  onColors?: string[];
  maxVal?: number;
  compact?: boolean;
  revealed?: boolean;
  ariaLabel?: string;
  getTooltip?: (index: number, value: number) => TooltipData;
}

function RollingNumeral({
  text,
  color,
  reducedMotion,
}: {
  text: string;
  color?: string;
  reducedMotion: boolean;
}) {
  const [prevText, setPrevText] = useState<string | null>(null);
  const [currentText, setCurrentText] = useState(text);
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    if (text === currentText) return;
    if (reducedMotion) {
      setCurrentText(text);
      setPrevText(null);
      return;
    }

    setPrevText(currentText);
    setCurrentText(text);
    setEntering(true);

    const raf = requestAnimationFrame(() => {
      setEntering(false);
    });
    const timer = window.setTimeout(() => {
      setPrevText(null);
    }, 620);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [text, currentText, reducedMotion]);

  return (
    <>
      {prevText ? (
        <span
          className="rot-num-text is-exiting"
          style={color ? { color } : undefined}
          aria-hidden="true"
        >
          {prevText}
        </span>
      ) : null}
      <span
        className={`rot-num-text ${entering ? 'is-entering' : 'is-active'}`}
        style={color ? { color } : undefined}
      >
        {currentText}
      </span>
    </>
  );
}

export function RotatedNumeralBars({
  labels,
  values,
  colors,
  onColors,
  maxVal,
  compact = false,
  revealed = true,
  ariaLabel = 'Bar chart with rotated percentage numerals',
  getTooltip,
}: RotatedNumeralBarsProps) {
  const { showTooltip, hideTooltip } = useTooltip();
  const reducedMotion = useReducedMotion();
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const max = maxVal || Math.max(...values, 1);

  return (
    <div className={`rot-bars-wrap${revealed ? ' is-revealed' : ''}`}>
      <div
        className={`rot-bars-stage${compact ? ' rot-bars-stage--outlook' : ''}`}
        role="group"
        aria-label={ariaLabel}
      >
        {labels.map((label, idx) => {
          const val = values[idx] ?? 0;
          const ratio = revealed ? val / max : 0;
          const rStr = ratio.toFixed(4);
          const delayMs = reducedMotion ? 0 : idx * 60;
          const anchorDelay = reducedMotion ? 0 : idx * 60 + 280;
          const onColor = onColors?.[idx] || 'var(--ink)';
          const numStr = `${val}%`;
          const info: TooltipData = getTooltip
            ? getTooltip(idx, val)
            : { cat: label, val: `${val} %`, sub: '' };

          return (
            <button
              key={label}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              className="rot-bar-btn"
              aria-label={`${label}: ${val} percent`}
              style={{ '--bar-ratio': rStr } as React.CSSProperties}
              onPointerEnter={(e) => showTooltip(e.currentTarget, info, e)}
              onPointerMove={(e) => showTooltip(e.currentTarget, info, e)}
              onPointerLeave={hideTooltip}
              onFocus={(e) => showTooltip(e.currentTarget, info)}
              onBlur={hideTooltip}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight') {
                  e.preventDefault();
                  btnRefs.current[(idx + 1) % labels.length]?.focus();
                } else if (e.key === 'ArrowLeft') {
                  e.preventDefault();
                  btnRefs.current[(idx - 1 + labels.length) % labels.length]?.focus();
                }
              }}
            >
              <div
                className="rot-bar-fill"
                style={{
                  background: colors[idx],
                  transform: `scaleY(${rStr})`,
                  transitionDelay: `${delayMs}ms`,
                }}
              />
              <div
                className="rot-num-anchor"
                style={{ transitionDelay: `${anchorDelay}ms` }}
              >
                <RollingNumeral text={numStr} reducedMotion={reducedMotion} />
              </div>
              <div
                className="rot-bar-clip"
                aria-hidden="true"
                style={{ transitionDelay: `${delayMs}ms` }}
              >
                <div
                  className="rot-num-anchor"
                  style={{ transitionDelay: `${anchorDelay}ms` }}
                >
                  <RollingNumeral
                    text={numStr}
                    color={onColor}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>
      <div className="rot-bars-labels">
        {labels.map((label) => (
          <span className="rot-bar-label" key={label}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
