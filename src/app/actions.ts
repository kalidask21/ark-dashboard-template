'use server';

import { cookies } from 'next/headers';
import {
  computeOLS,
  DEFAULT_THEME,
  FOLIO_DATA,
  isValidThemeId,
  THEME_COOKIE_NAME,
} from '@/data/folioData';
import type {
  MarketRow,
  MarketSortCol,
  OLSResult,
  SortDirection,
  ThemeId,
} from '@/types/folio';

const VALID_REGIONS = new Set([
  'All',
  'Europe',
  'Asia-Pacific',
  'Americas',
  'Middle East & Africa',
]);

const VALID_SORT_COLS = new Set<MarketSortCol>([
  'market',
  'region',
  'n',
  'policy',
  'share',
  'bps',
  'delta',
]);

const VALID_SECTORS = new Set(FOLIO_DATA.pricing.sectors.map((s) => s.name));

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  // Prevent CSV formula injection while preserving explicit numeric signs like +5.1
  const needsFormulaGuard = /^[=@\t\r]/.test(str);
  const safe = needsFormulaGuard ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function setThemeAction(themeId: string): Promise<{ ok: boolean; themeId: ThemeId }> {
  const safeTheme: ThemeId = isValidThemeId(themeId) ? themeId : DEFAULT_THEME;
  const cookieStore = await cookies();
  cookieStore.set(THEME_COOKIE_NAME, safeTheme, {
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  });
  return { ok: true, themeId: safeTheme };
}

export async function resetThemeAction(): Promise<{ ok: boolean; themeId: ThemeId }> {
  const cookieStore = await cookies();
  cookieStore.delete(THEME_COOKIE_NAME);
  return { ok: true, themeId: DEFAULT_THEME };
}

export interface MarketQueryInput {
  search: string;
  region: string;
  sortCol: MarketSortCol;
  sortDir: SortDirection;
}

export interface MarketQueryResult {
  rows: MarketRow[];
  totalCount: number;
  filteredCount: number;
}

function filterAndSortMarkets(input: MarketQueryInput): MarketRow[] {
  const safeQuery = typeof input.search === 'string' ? input.search.trim().slice(0, 80).toLowerCase() : '';
  const safeRegion = VALID_REGIONS.has(input.region) ? input.region : 'All';
  const safeSortCol: MarketSortCol = VALID_SORT_COLS.has(input.sortCol) ? input.sortCol : 'share';
  const safeSortDir: SortDirection = input.sortDir === 'asc' ? 'asc' : 'desc';

  return FOLIO_DATA.markets
    .filter((m) => safeRegion === 'All' || m.region === safeRegion)
    .filter((m) => !safeQuery || m.market.toLowerCase().includes(safeQuery))
    .sort((a, b) => {
      const av = a[safeSortCol];
      const bv = b[safeSortCol];
      const cmp = typeof av === 'string' && typeof bv === 'string'
        ? av.localeCompare(bv)
        : Number(av) - Number(bv);
      return safeSortDir === 'asc' ? cmp : -cmp;
    });
}

export async function queryMarketsAction(input: MarketQueryInput): Promise<MarketQueryResult> {
  const rows = filterAndSortMarkets(input);
  return {
    rows,
    totalCount: FOLIO_DATA.markets.length,
    filteredCount: rows.length,
  };
}

export interface ExportCsvResult {
  filename: string;
  csv: string;
  rowCount: number;
}

export async function exportMarketsCsvAction(input: MarketQueryInput): Promise<ExportCsvResult> {
  const rows = filterAndSortMarkets(input);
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
    header.map(escapeCsvCell).join(','),
    ...rows.map((m) =>
      [
        `"${m.market.replace(/"/g, '""')}"`,
        `"${m.region.replace(/"/g, '""')}"`,
        m.n,
        m.policy,
        m.share.toFixed(1),
        m.bps,
        `+${m.delta.toFixed(1)}`,
        ...m.trend.map((v) => v.toFixed(1)),
      ].join(',')
    ),
  ];

  return {
    filename: 'folio-dashboard-template-data.csv',
    csv: lines.join('\n'),
    rowCount: rows.length,
  };
}

export interface RegressionQueryInput {
  activeSectors: string[];
  minScore: number;
}

export async function computeRegressionAction(
  input: RegressionQueryInput
): Promise<OLSResult | null> {
  const safeSectors = new Set(
    (Array.isArray(input.activeSectors) ? input.activeSectors : []).filter((s) =>
      VALID_SECTORS.has(s)
    )
  );
  const safeMinScore = Number.isFinite(input.minScore)
    ? Math.max(0, Math.min(100, Math.round(input.minScore)))
    : 0;

  const visible = FOLIO_DATA.pricing.deals.filter(
    (d) => safeSectors.has(d.sector) && d.score >= safeMinScore
  );

  return computeOLS(visible);
}
