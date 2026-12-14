'use client';

import React, { useEffect, useState } from 'react';
import { fmt } from '@/data/folioData';
import { useReducedMotion } from '@/hooks/useChartLayout';

export interface KpiItem {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  ariaLabel: string;
  caption: string;
  delta?: string;
}

export interface KpiStripProps {
  items: KpiItem[];
  revealed?: boolean;
  ariaLabel?: string;
}

function CountUpValue({
  target,
  decimals = 0,
  revealed,
}: {
  target: number;
  decimals?: number;
  revealed: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const [display, setDisplay] = useState<string>(() => fmt(target, decimals));

  useEffect(() => {
    if (!revealed) return;
    if (reducedMotion) {
      setDisplay(fmt(target, decimals));
      return;
    }

    const duration = 1200;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(fmt(target * eased, decimals));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(fmt(target, decimals));
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, decimals, revealed, reducedMotion]);

  return <>{display}</>;
}

export function KpiStrip({
  items,
  revealed = true,
  ariaLabel = 'Headline sample metrics',
}: KpiStripProps) {
  return (
    <div className="hero-kpi-strip" aria-label={ariaLabel}>
      {items.map((item) => (
        <div className="kpi-cell" key={item.ariaLabel}>
          <span className="kpi-num num" aria-label={item.ariaLabel}>
            {item.prefix}
            <CountUpValue
              target={item.value}
              decimals={item.decimals ?? 0}
              revealed={revealed}
            />
            {item.suffix}
          </span>
          <span className="kpi-cap">{item.caption}</span>
          {item.delta ? <span className="kpi-delta num">{item.delta}</span> : null}
        </div>
      ))}
    </div>
  );
}
