'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import { FOLIO_DATA, fmt, scaleLinear } from '@/data/folioData';
import type { MarketRow, MarketSortCol, SortDirection } from '@/types/folio';
import { exportMarketsCsvAction, queryMarketsAction } from '@/app/actions';
import { SegmentedControl } from '@/components/ui/SegmentedControl';

export interface MarketIndexTableProps {
  initialMarkets?: MarketRow[];
  useServerActions?: boolean;
}

const REGION_OPTIONS = [
  { value: 'All', label: 'All' },
  { value: 'Europe', label: 'Europe' },
  { value: 'Asia-Pacific', label: 'Asia-Pacific' },
  { value: 'Americas', label: 'Americas' },
  { value: 'Middle East & Africa', label: 'MEA' },
];

const TABLE_COLS: {
  key: MarketSortCol | 'trend';
  label: string;
  num: boolean;
  nosort?: boolean;
}[] = [
  { key: 'market', label: 'Market', num: false },
  { key: 'region', label: 'Region', num: false },
  { key: 'n', label: 'Records', num: true },
  { key: 'policy', label: 'Policy (%)', num: true },
  { key: 'share', label: 'Adoption 2026 (%)', num: true },
  { key: 'bps', label: 'Efficiency gain (bps)', num: true },
  { key: 'delta', label: 'Δ YoY (pp)', num: true },
  { key: 'trend', label: 'Trend 2021–26', num: false, nosort: true },
];

function TrendSparkline({ vals }: { vals: number[] }) {
  const w = 96;
  const h = 24;
  const pad = 3;
  const maxV = Math.max(...vals, 25);
  const xS = scaleLinear(0, vals.length - 1, pad, w - pad - 3);
  const yS = scaleLinear(0, maxV, h - pad, pad);
  const pts = vals.map((v, i) => `${xS(i).toFixed(1)},${yS(v).toFixed(1)}`).join(' ');
  const lx = xS(vals.length - 1);
  const ly = yS(vals[vals.length - 1]);

  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <polyline fill="none" stroke="var(--violet)" strokeWidth={1.5} points={pts} />
      <circle cx={lx} cy={ly} r={2.5} fill="var(--violet)" />
    </svg>
  );
}

export function MarketIndexTable({
  initialMarkets = FOLIO_DATA.markets,
  useServerActions = true,
}: MarketIndexTableProps) {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState('All');
  const [sortCol, setSortCol] = useState<MarketSortCol>('share');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [serverRows, setServerRows] = useState<MarketRow[] | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(searchInput), 120);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  // Synchronize filtered/sorted rows via Next.js Server Action
  useEffect(() => {
    if (!useServerActions || initialMarkets !== FOLIO_DATA.markets) {
      setServerRows(null);
      return;
    }
    let cancelled = false;
    startTransition(() => {
      void queryMarketsAction({
        search: debouncedQuery,
        region: regionFilter,
        sortCol,
        sortDir,
      })
        .then((res) => {
          if (!cancelled) setServerRows(res.rows);
        })
        .catch(() => {
          // Graceful fallback when running inside standalone Storybook
        });
    });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, regionFilter, sortCol, sortDir, useServerActions, initialMarkets]);

  const localRows = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return initialMarkets
      .filter((m) => regionFilter === 'All' || m.region === regionFilter)
      .filter((m) => !q || m.market.toLowerCase().includes(q))
      .sort((a, b) => {
        const av = a[sortCol];
        const bv = b[sortCol];
        const cmp =
          typeof av === 'string' && typeof bv === 'string'
            ? av.localeCompare(bv)
            : Number(av) - Number(bv);
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [initialMarkets, debouncedQuery, regionFilter, sortCol, sortDir]);

  const rows = serverRows ?? localRows;

  const handleSort = (key: MarketSortCol) => {
    if (sortCol === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortCol(key);
      setSortDir(key === 'market' || key === 'region' ? 'asc' : 'desc');
    }
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedQuery('');
    setRegionFilter('All');
  };

  const triggerDownload = (filename: string, csv: string) => {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadCsv = async () => {
    setIsExporting(true);
    try {
      if (useServerActions && initialMarkets === FOLIO_DATA.markets) {
        const result = await exportMarketsCsvAction({
          search: debouncedQuery,
          region: regionFilter,
          sortCol,
          sortDir,
        });
        triggerDownload(result.filename, result.csv);
      } else {
        throw new Error('Local fallback');
      }
    } catch {
      const header = [
        'Market',
        'Region',
        'Records',
        'Policy (%)',
        'Adoption 2026 (%)',
        'Efficiency gain (bps)',
        'Delta YoY (pp)',
        '2021',
        '2022',
        '2023',
        '2024',
        '2025',
        '2026',
      ];
      const lines = [
        header.join(','),
        ...rows.map((m) =>
          [
            `"${m.market}"`,
            `"${m.region}"`,
            m.n,
            m.policy,
            m.share.toFixed(1),
            m.bps,
            `+${m.delta.toFixed(1)}`,
            ...m.trend.map((v) => v.toFixed(1)),
          ].join(',')
        ),
      ];
      triggerDownload('folio-dashboard-template-data.csv', lines.join('\n'));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div>
      <div className="controls-row">
        <div>
          <h3 className="h3-sub">Interactive Data Index, sample of {initialMarkets.length} markets</h3>
          <p className="mono-meta num" aria-live="polite" style={{ marginTop: '4px' }}>
            Showing {rows.length} of {initialMarkets.length} markets
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--s-3)', alignItems: 'center' }}>
          <label className="sr-only" htmlFor="marketSearch">
            Search markets
          </label>
          <input
            type="search"
            id="marketSearch"
            className="text-input"
            placeholder="Filter by market name…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <SegmentedControl
            options={REGION_OPTIONS}
            value={regionFilter}
            onChange={setRegionFilter}
            ariaLabel="Filter markets by region"
            id="marketRegionFilters"
          />
          <button
            type="button"
            className="fig-table-btn"
            id="downloadCsvBtn"
            disabled={isExporting}
            onClick={() => void handleDownloadCsv()}
          >
            {isExporting ? 'Generating CSV…' : 'Download CSV ↓'}
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="empty-state">
          <span>No markets match &ldquo;{debouncedQuery.trim() || regionFilter}&rdquo;.</span>
          <button type="button" className="fig-table-btn" onClick={handleClearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <div
          className="market-table-scroll"
          tabIndex={0}
          role="region"
          aria-label="Interactive Data Index table"
        >
          <table className="data-table">
            <thead>
              <tr>
                {TABLE_COLS.map((c) => {
                  if (c.nosort) {
                    return (
                      <th key={c.key} scope="col">
                        {c.label}
                      </th>
                    );
                  }
                  const colKey = c.key as MarketSortCol;
                  const sorted = sortCol === colKey;
                  const ariaSort = sorted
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
                        onClick={() => handleSort(colKey)}
                      >
                        {c.label}{' '}
                        <span aria-hidden="true">
                          {sorted ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
                        </span>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.map((m) => (
                <tr
                  key={m.market}
                  aria-label={`${m.market} (${m.region}): sample adoption rose from ${fmt(m.trend[0], 1)} % to ${fmt(m.trend[5], 1)} % between 2021 and 2026`}
                >
                  <td style={{ fontWeight: 500 }}>{m.market}</td>
                  <td style={{ color: 'var(--ink-2)' }}>{m.region}</td>
                  <td className="is-num">{m.n}</td>
                  <td className="is-num">
                    <span className="inline-bar-cell">
                      <span className="inline-bar-track" aria-hidden="true">
                        <span
                          className="inline-bar-fill"
                          style={{ width: `${m.policy}%` }}
                        />
                      </span>
                      <span>{m.policy}</span>
                    </span>
                  </td>
                  <td className="is-num">
                    <span className="inline-bar-cell">
                      <span className="inline-bar-track" aria-hidden="true">
                        <span
                          className="inline-bar-fill"
                          style={{ width: `${(m.share / 30) * 100}%` }}
                        />
                      </span>
                      <span>{fmt(m.share, 1)}</span>
                    </span>
                  </td>
                  <td className="is-num">{m.bps}</td>
                  <td
                    className="is-num"
                    style={{ color: 'var(--violet-ink)', fontWeight: 500 }}
                  >
                    +{fmt(m.delta, 1)}
                  </td>
                  <td>
                    <TrendSparkline vals={m.trend} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
