'use client';

import React, { useMemo, useState } from 'react';
import { FOLIO_DATA, fmt } from '@/data/folioData';
import type { SampleRegionRow, SortDirection } from '@/types/folio';

export interface RegionalBreakdownTableProps {
  rows?: SampleRegionRow[];
  onRowHover?: (region: string | null) => void;
  showCaption?: boolean;
}

type RegionSortKey = 'region' | 'n' | 'share' | 'medianBook';

const COLUMNS: { key: RegionSortKey; label: string; num: boolean }[] = [
  { key: 'region', label: 'Region', num: false },
  { key: 'n', label: 'Records', num: true },
  { key: 'share', label: 'Share of sample', num: true },
  { key: 'medianBook', label: 'Median volume ($bn)', num: true },
];

export function RegionalBreakdownTable({
  rows = FOLIO_DATA.sampleRegion,
  onRowHover,
  showCaption = true,
}: RegionalBreakdownTableProps) {
  const [sortCol, setSortCol] = useState<RegionSortKey>('n');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  const sorted = useMemo(() => {
    return [...rows].sort((a, b) => {
      const av = a[sortCol];
      const bv = b[sortCol];
      const cmp =
        typeof av === 'string' && typeof bv === 'string'
          ? av.localeCompare(bv)
          : Number(av) - Number(bv);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sortCol, sortDir]);

  const totalN = useMemo(() => rows.reduce((sum, r) => sum + r.n, 0), [rows]);

  const handleSort = (key: RegionSortKey) => {
    if (sortCol === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortCol(key);
      setSortDir(key === 'region' ? 'asc' : 'desc');
    }
  };

  return (
    <div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {COLUMNS.map((c) => {
                const isSorted = sortCol === c.key;
                const ariaSort = isSorted
                  ? sortDir === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none';
                return (
                  <th
                    key={c.key}
                    className={c.num ? 'is-num' : undefined}
                    scope="col"
                    aria-sort={ariaSort}
                  >
                    <button
                      type="button"
                      className="sort-btn"
                      onClick={() => handleSort(c.key)}
                    >
                      {c.label}{' '}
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
            {sorted.map((r) => (
              <tr
                key={r.region}
                tabIndex={0}
                onPointerEnter={() => onRowHover?.(r.region)}
                onPointerLeave={() => onRowHover?.(null)}
                onFocus={() => onRowHover?.(r.region)}
                onBlur={() => onRowHover?.(null)}
              >
                <td>{r.region}</td>
                <td className="is-num">{fmt(r.n)}</td>
                <td className="is-num">
                  <span className="inline-bar-cell">
                    <span className="inline-bar-track" aria-hidden="true">
                      <span
                        className="inline-bar-fill"
                        style={{ width: `${(r.share / 40) * 100}%` }}
                      />
                    </span>
                    <span>{fmt(r.share, 1)} %</span>
                  </span>
                </td>
                <td className="is-num">{fmt(r.medianBook, 1)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td>Total</td>
              <td className="is-num">{fmt(totalN)}</td>
              <td className="is-num">100.0 %</td>
              <td className="is-num">—</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {showCaption ? (
        <div className="fig-caption">
          <div className="fig-meta">
            <span className="micro-upper">FIG. 02B</span>
            <span className="fig-text">
              Regional distribution and median volume across 412 sample records; hover rows to
              highlight Section 01.
            </span>
            <span className="mono-meta">Source: Folio sample dataset, n = 412</span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
