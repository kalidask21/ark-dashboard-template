'use client';

import React, { useMemo, useRef, useState } from 'react';
import { FOLIO_DATA } from '@/data/folioData';
import type { ExposureData, SortDirection } from '@/types/folio';
import { useTooltip } from '@/components/providers/TooltipProvider';
import { FigureCaption } from '@/components/ui/FigureCaption';

export interface ExposureHeatmapProps {
  data?: ExposureData;
  initialThreshold?: number;
  showCaption?: boolean;
}

function binStyle(v: number): { bg: string; fg: string } {
  if (v >= 80) return { bg: 'var(--violet-600)', fg: 'var(--white)' };
  if (v >= 65) return { bg: 'var(--violet-500)', fg: 'var(--white)' };
  if (v >= 45) return { bg: 'var(--violet-400)', fg: 'var(--ink)' };
  if (v >= 25) return { bg: 'var(--violet-300)', fg: 'var(--ink)' };
  if (v >= 10) return { bg: 'var(--violet-200)', fg: 'var(--ink)' };
  return { bg: 'var(--violet-100)', fg: 'var(--ink)' };
}

export function ExposureHeatmap({
  data = FOLIO_DATA.exposure,
  initialThreshold = 0,
  showCaption = true,
}: ExposureHeatmapProps) {
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [threshold, setThreshold] = useState(initialThreshold);
  const [crosshair, setCrosshair] = useState<{ r: number; c: number } | null>(null);
  const [focusedCell, setFocusedCell] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const cellRefs = useRef<(HTMLButtonElement | null)[][]>([]);
  const { showTooltip, hideTooltip } = useTooltip();

  const sortedRows = useMemo(() => {
    const rows = [...data.rows];
    if (sortCol !== null) {
      rows.sort((a, b) =>
        sortDir === 'desc'
          ? b.vals[sortCol] - a.vals[sortCol]
          : a.vals[sortCol] - b.vals[sortCol]
      );
    }
    return rows;
  }, [data.rows, sortCol, sortDir]);

  const totalCells = sortedRows.length * data.cols.length;
  const passingCells = useMemo(
    () =>
      sortedRows.reduce(
        (acc, row) => acc + row.vals.filter((v) => v >= threshold).length,
        0
      ),
    [sortedRows, threshold]
  );

  const handleSort = (cIdx: number) => {
    if (sortCol === cIdx) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortCol(cIdx);
      setSortDir('desc');
    }
  };

  return (
    <div>
      <div className="controls-row">
        <label className="range-control" htmlFor="hmThreshold">
          <span>
            Highlight cells at least <strong className="num">{threshold}</strong> %
          </span>
          <input
            type="range"
            id="hmThreshold"
            min={0}
            max={90}
            step={5}
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value, 10))}
          />
        </label>
        <span className="mono-meta num" aria-live="polite">
          {passingCells} of {totalCells} cells
        </span>
      </div>

      <div className="heatmap-scroll">
        <table
          className="heatmap-table"
          role="grid"
          aria-label="Interactive category heatmap by region"
        >
          <thead>
            <tr>
              <th className="hm-sector-col" scope="col">
                Category
              </th>
              {data.cols.map((col, cIdx) => {
                const isSorted = sortCol === cIdx;
                const ariaSort = isSorted
                  ? sortDir === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none';
                return (
                  <th
                    key={col}
                    scope="col"
                    aria-sort={ariaSort}
                    className={col === 'Global' ? 'hm-global-col' : undefined}
                  >
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => handleSort(cIdx)}
                    >
                      {col === 'Global' ? 'Global (weighted)' : col}{' '}
                      <span aria-hidden="true">
                        {isSorted ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sortedRows.map((row, rIdx) => {
              if (!cellRefs.current[rIdx]) cellRefs.current[rIdx] = [];
              return (
                <tr key={row.sector}>
                  <th scope="row" className="hm-row-label">
                    {row.sector}
                  </th>
                  {row.vals.map((v, cIdx) => {
                    const st = binStyle(v);
                    const diff = v - row.vals[4];
                    const isGlobal = cIdx === 4;
                    const isBelow = v < threshold;
                    const isDim =
                      crosshair !== null && crosshair.r !== rIdx && crosshair.c !== cIdx;
                    const isTabTarget = focusedCell.r === rIdx && focusedCell.c === cIdx;
                    const info = {
                      cat: `${row.sector} · ${data.cols[cIdx]}`,
                      val: `${v} % index`,
                      sub: isGlobal
                        ? 'Weighted global average'
                        : `${diff >= 0 ? '+' : '−'}${Math.abs(diff)} pp vs Global (${row.vals[4]} %)`,
                    };

                    return (
                      <td
                        key={`${row.sector}-${data.cols[cIdx]}`}
                        className={isGlobal ? 'hm-global-col' : undefined}
                      >
                        <button
                          ref={(el) => {
                            cellRefs.current[rIdx][cIdx] = el;
                          }}
                          type="button"
                          className={`hm-cell-btn${isBelow ? ' is-below' : ''}${isDim ? ' is-dim' : ''}`}
                          style={{ background: st.bg, color: st.fg }}
                          tabIndex={isTabTarget ? 0 : -1}
                          aria-label={`${row.sector}, ${data.cols[cIdx]}: ${v} percent intensity${
                            isGlobal
                              ? ''
                              : `, ${diff >= 0 ? '+' : '−'}${Math.abs(diff)} pp vs Global`
                          }`}
                          onPointerEnter={(e) => {
                            setCrosshair({ r: rIdx, c: cIdx });
                            showTooltip(e.currentTarget, info, e);
                          }}
                          onPointerMove={(e) => showTooltip(e.currentTarget, info, e)}
                          onPointerLeave={() => {
                            setCrosshair(null);
                            hideTooltip();
                          }}
                          onFocus={(e) => {
                            setCrosshair({ r: rIdx, c: cIdx });
                            setFocusedCell({ r: rIdx, c: cIdx });
                            showTooltip(e.currentTarget, info);
                          }}
                          onBlur={() => {
                            setCrosshair(null);
                            hideTooltip();
                          }}
                          onKeyDown={(e) => {
                            let nr = rIdx;
                            let nc = cIdx;
                            if (e.key === 'ArrowRight') nc = Math.min(data.cols.length - 1, cIdx + 1);
                            else if (e.key === 'ArrowLeft') nc = Math.max(0, cIdx - 1);
                            else if (e.key === 'ArrowDown')
                              nr = Math.min(sortedRows.length - 1, rIdx + 1);
                            else if (e.key === 'ArrowUp') nr = Math.max(0, rIdx - 1);
                            else if (e.key === 'Home') nc = 0;
                            else if (e.key === 'End') nc = data.cols.length - 1;
                            else return;
                            e.preventDefault();
                            setFocusedCell({ r: nr, c: nc });
                            cellRefs.current[nr]?.[nc]?.focus();
                          }}
                        >
                          {v}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mono-meta hm-mobile-cue">
        Swipe table horizontally to compare all regions →
      </p>

      <div className="hm-ramp" aria-label="Heatmap colour scale">
        <span className="micro-upper" style={{ marginRight: 'var(--s-1)' }}>
          Scale
        </span>
        {[
          { label: '0–9 %', bg: 'var(--violet-100)' },
          { label: '10–24 %', bg: 'var(--violet-200)' },
          { label: '25–44 %', bg: 'var(--violet-300)' },
          { label: '45–64 %', bg: 'var(--violet-400)' },
          { label: '65–79 %', bg: 'var(--violet-500)' },
          { label: '80+ %', bg: 'var(--violet-600)' },
        ].map((item) => (
          <span className="hm-ramp-item" key={item.label}>
            <span className="hm-ramp-box" style={{ background: item.bg }} />
            {item.label}
          </span>
        ))}
      </div>

      {showCaption ? (
        <FigureCaption
          fig="FIG. 07"
          caption="Interactive 10×5 matrix heatmap with column sorting, crosshair focus, and threshold slider."
          columns={[
            { label: 'Category', num: false },
            ...data.cols.map((c) => ({ label: `${c} (%)`, num: true })),
          ]}
          rows={sortedRows.map((r) => [r.sector, ...r.vals.map((v) => `${v} %`)])}
        />
      ) : null}
    </div>
  );
}
