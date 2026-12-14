'use client';

import React, { useId, useMemo, useRef, useState } from 'react';
import { FOLIO_DATA, fmt } from '@/data/folioData';
import type { HeroMatrixData, MatrixMode } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { useContainerWidth, useReducedMotion } from '@/hooks/useChartLayout';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { FigureCaption } from '@/components/ui/FigureCaption';

export interface UnitMatrixChartProps {
  data?: HeroMatrixData;
  palette?: string[];
  initialMode?: MatrixMode;
  highlightRegion?: string | null;
  revealed?: boolean;
  showCaption?: boolean;
}

const MODE_OPTIONS: { value: MatrixMode; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'region', label: 'Region' },
  { value: 'assetSize', label: 'Tier' },
  { value: 'role', label: 'Segment' },
];

export function UnitMatrixChart({
  data = FOLIO_DATA.heroMatrix,
  palette = FOLIO_DATA.palette,
  initialMode = 'all',
  highlightRegion = null,
  revealed = true,
  showCaption = true,
}: UnitMatrixChartProps) {
  const [mode, setMode] = useState<MatrixMode>(initialMode);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const width = useContainerWidth(hostRef, 500, 260);
  const reducedMotion = useReducedMotion();
  const { showTooltip, hideTooltip } = useTooltip();
  const uid = useId();

  const layoutData = useMemo(() => {
    const w = width;
    const total = data.total;
    const gap = w < 440 ? 3 : 4;
    const allCols = w >= 520 ? 34 : w >= 380 ? 28 : 24;
    const sq = (w - (allCols - 1) * gap) / allCols;
    const step = sq + gap;

    if (mode === 'all') {
      const cols = allCols;
      const rows = Math.ceil(total / cols);
      const h = rows * step - gap;
      const maxDiag = cols + rows - 2 || 1;
      const squares = Array.from({ length: total }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        return {
          idx: i,
          x: c * step,
          y: r * step,
          size: sq,
          fill: 'var(--ink-3)',
          delay: reducedMotion ? 0 : Math.round(((c + r) / maxDiag) * 900),
        };
      });
      return {
        viewBox: `0 0 ${w} ${h}`,
        squares,
        labels: [] as { key: string; x: number; y: number; text: string }[],
        hits: [
          {
            key: 'all',
            x: 0,
            y: 0,
            width: w,
            height: h,
            ariaLabel: `All sample records: ${total} records, 100.0 percent of sample`,
            info: {
              cat: 'Sample dataset',
              val: `${total} records`,
              sub: '100.0 % across 64 markets',
            },
          },
        ],
      };
    }

    const groups = data[mode];
    const twoCol = w >= 520;
    const colGap = 24;
    const blockW = twoCol ? (w - colGap) / 2 : w;
    const blockCols = Math.max(10, Math.floor((blockW + gap) / step));
    const bSq = (blockW - (blockCols - 1) * gap) / blockCols;
    const bStep = bSq + gap;

    const squares: {
      idx: number;
      x: number;
      y: number;
      size: number;
      fill: string;
      delay: number;
    }[] = [];
    const labels: { key: string; x: number; y: number; text: string }[] = [];
    const hits: {
      key: string;
      x: number;
      y: number;
      width: number;
      height: number;
      ariaLabel: string;
      info: { cat: string; val: string; sub: string };
    }[] = [];

    let idxCursor = 0;
    let rowY = 0;
    const rowStride = twoCol ? 2 : 1;

    for (let rowIdx = 0; rowIdx < groups.length; rowIdx += rowStride) {
      const rowGroups = groups.slice(rowIdx, rowIdx + rowStride);
      let maxRowH = 0;

      rowGroups.forEach((grp, colPos) => {
        const gIdx = rowIdx + colPos;
        const color = palette[gIdx % palette.length];
        const baseX = twoCol ? colPos * (blockW + colGap) : 0;
        const share = fmt((grp.count / total) * 100, 1);
        const displayName =
          blockW < 305 && grp.name === 'Development / export-credit agency'
            ? 'Dev. / export-credit'
            : grp.name;

        labels.push({
          key: `${mode}-${grp.name}`,
          x: baseX,
          y: rowY + 13,
          text: `${displayName} · ${grp.count} (${share}%)`,
        });

        const gridTop = rowY + 22;
        const rows = Math.ceil(grp.count / blockCols);
        const blockH = rows * bStep - gap;
        if (blockH > maxRowH) maxRowH = blockH;
        const isDim = Boolean(
          highlightRegion && mode === 'region' && highlightRegion !== grp.name
        );

        for (let j = 0; j < grp.count; j++) {
          const i = idxCursor + j;
          if (i >= total) continue;
          const c = j % blockCols;
          const r = Math.floor(j / blockCols);
          squares.push({
            idx: i,
            x: baseX + c * bStep,
            y: gridTop + r * bStep,
            size: bSq,
            fill: isDim ? 'var(--neutral-data)' : color,
            delay: reducedMotion ? 0 : Math.min(600, Math.round((i / total) * 540)),
          });
        }

        hits.push({
          key: `${mode}-${grp.name}`,
          x: baseX,
          y: gridTop,
          width: blockW,
          height: blockH,
          ariaLabel: `${grp.name}: ${grp.count} records, ${share} percent of ${total}`,
          info: {
            cat: mode === 'assetSize' ? 'Tier' : mode === 'region' ? 'Region' : 'Segment',
            val: `${grp.name}: ${grp.count}`,
            sub: `${share} % of ${total} records`,
          },
        });

        idxCursor += grp.count;
      });

      rowY += 22 + maxRowH + 22;
    }

    return {
      viewBox: `0 0 ${w} ${Math.max(100, rowY - 14)}`,
      squares,
      labels,
      hits,
    };
  }, [width, data, palette, mode, highlightRegion, reducedMotion]);

  const tableRows = useMemo(() => {
    if (mode === 'all') {
      return [['All sample records', String(data.total), '100.0 %']];
    }
    return data[mode].map((g) => [
      g.name,
      String(g.count),
      `${fmt((g.count / data.total) * 100, 1)} %`,
    ]);
  }, [data, mode]);

  return (
    <div>
      <div className="controls-row">
        <span className="h3-sub" style={{ fontSize: '15px' }}>
          Unit matrix chart, one square per sample record
        </span>
        <SegmentedControl
          options={MODE_OPTIONS}
          value={mode}
          onChange={setMode}
          ariaLabel={`Group ${data.total} sample records by`}
        />
      </div>

      <div ref={hostRef}>
        <svg
          className={`matrix-svg${revealed ? ' is-revealed' : ''}`}
          viewBox={layoutData.viewBox}
          role="group"
          aria-labelledby={`${uid}-title ${uid}-desc`}
        >
          <title id={`${uid}-title`}>
            {`Unit matrix chart, ${data.total} sample records, one square per record`}
          </title>
          <desc id={`${uid}-desc`}>
            Interactive unit matrix chart of {data.total} sample records across 64 markets,
            switchable by region, tier and segment.
          </desc>

          <g className="matrix-labels">
            {layoutData.labels.map((l) => (
              <text key={l.key} x={l.x} y={l.y} className="svg-label">
                {l.text}
              </text>
            ))}
          </g>

          <g className="matrix-squares">
            {layoutData.squares.map((sq) => (
              <rect
                key={sq.idx}
                className="matrix-sq"
                width={sq.size.toFixed(2)}
                height={sq.size.toFixed(2)}
                fill={sq.fill}
                aria-hidden="true"
                style={{
                  transform: `translate3d(${sq.x.toFixed(2)}px, ${sq.y.toFixed(2)}px, 0)`,
                  transitionDelay: `${sq.delay}ms`,
                }}
              />
            ))}
          </g>

          <g className="matrix-hits">
            {layoutData.hits.map((hit) => (
              <rect
                key={hit.key}
                x={hit.x}
                y={hit.y}
                width={hit.width}
                height={hit.height}
                fill="transparent"
                tabIndex={0}
                role="img"
                className="matrix-group-hit"
                aria-label={hit.ariaLabel}
                onPointerEnter={(e) => showTooltip(e.currentTarget, hit.info, e)}
                onPointerMove={(e) => showTooltip(e.currentTarget, hit.info, e)}
                onPointerLeave={hideTooltip}
                onFocus={(e) => showTooltip(e.currentTarget, hit.info)}
                onBlur={hideTooltip}
              />
            ))}
          </g>
        </svg>
      </div>

      {showCaption ? (
        <FigureCaption
          fig="FIG. 01"
          caption="Unit matrix of 412 sample records across 64 markets; select a grouping above to animate and disaggregate."
          columns={[
            { label: 'Category', num: false },
            { label: 'Records (n)', num: true },
            { label: 'Share (%)', num: true },
          ]}
          rows={tableRows}
        />
      ) : null}
    </div>
  );
}
