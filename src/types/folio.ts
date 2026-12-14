export type ThemeId =
  | 'lavender-press'
  | 'newsprint'
  | 'night-edition'
  | 'gazette-mono'
  | 'swiss-poster'
  | 'forest-ochre'
  | 'riso-pastel';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  desc: string;
}

export interface SectionMeta {
  id: string;
  num: string;
  short: string;
  folioL: string;
  folioR: string;
}

export type MatrixMode = 'all' | 'region' | 'assetSize' | 'role';

export interface MatrixGroup {
  name: string;
  count: number;
}

export interface HeroMatrixData {
  total: number;
  region: MatrixGroup[];
  assetSize: MatrixGroup[];
  role: MatrixGroup[];
}

export interface SampleFunctionItem {
  name: string;
  value: number;
  color: string;
  text: string;
}

export interface SampleRegionRow {
  region: string;
  n: number;
  share: number;
  medianBook: number;
}

export interface PriorityItem {
  item: string;
  y2024: number;
  y2026: number;
}

export type DumbbellSortKey = 'y2026' | 'delta' | 'y2024';

export type RiskRegionKey =
  | 'Global'
  | 'Europe'
  | 'Asia-Pacific'
  | 'Americas'
  | 'Middle East & Africa';

export interface RiskRegionEntry {
  n: number;
  values: [number, number, number];
}

export interface RiskLimitsData {
  maxAll: number;
  labels: [string, string, string];
  colors: [string, string, string];
  regions: Record<RiskRegionKey, RiskRegionEntry>;
}

export interface RegulationPoint {
  year: number;
  value: number;
}

export interface RegulationEvent {
  id: string;
  pos: number;
  date: string;
  short: string;
  title: string;
  summary: string;
  why: string;
}

export type VolumeSeriesKey = 'loans' | 'green' | 'scf' | 'trans';

export interface VolumeSeriesSpec {
  key: VolumeSeriesKey;
  label: string;
  color: string;
}

export interface VolumeYearRow {
  year: string;
  loans: number;
  green: number;
  scf: number;
  trans: number;
  total: number;
  est: boolean;
}

export interface VolumeData {
  series: VolumeSeriesSpec[];
  years: VolumeYearRow[];
}

export interface ExposureRow {
  sector: string;
  vals: [number, number, number, number, number];
}

export interface ExposureData {
  cols: [string, string, string, string, string];
  rows: ExposureRow[];
}

export type WaffleSegmentKey = 'All' | 'Small' | 'Mid-market' | 'Enterprise';

export interface WaffleSplit {
  verified: number;
  estimated: number;
  none: number;
}

export interface LikertItem {
  id: number;
  text: string;
  vals: [number, number, number, number, number];
}

export type LikertSortMode = 'original' | 'agree';

export type ScatterShape = 'circle' | 'square' | 'triangle' | 'diamond' | 'hollow';

export interface PricingSectorSpec {
  name: string;
  color: string;
  shape: ScatterShape;
}

export interface PricingDeal {
  id: number;
  sector: string;
  score: number;
  bps: number;
}

export interface PricingData {
  sectors: PricingSectorSpec[];
  deals: PricingDeal[];
}

export interface OLSResult {
  slope: number;
  intercept: number;
  r2: number;
  pointCount: number;
}

export interface OutlookBarsData {
  maxAll: number;
  labels: [string, string, string];
  colors: [string, string, string];
  values: [number, number, number];
}

export interface MarketRow {
  market: string;
  region: Exclude<RiskRegionKey, 'Global'>;
  n: number;
  policy: number;
  share: number;
  bps: number;
  delta: number;
  trend: [number, number, number, number, number, number];
}

export type MarketSortCol = 'market' | 'region' | 'n' | 'policy' | 'share' | 'bps' | 'delta';
export type SortDirection = 'asc' | 'desc';

export interface FolioDataset {
  sections: SectionMeta[];
  palette: string[];
  heroMatrix: HeroMatrixData;
  sampleFunction: SampleFunctionItem[];
  sampleRegion: SampleRegionRow[];
  priorities: PriorityItem[];
  riskLimits: RiskLimitsData;
  regulationLine: RegulationPoint[];
  regulationEvents: RegulationEvent[];
  volume: VolumeData;
  exposure: ExposureData;
  waffle: Record<WaffleSegmentKey, WaffleSplit>;
  likert: LikertItem[];
  pricing: PricingData;
  outlookBars: OutlookBarsData;
  markets: MarketRow[];
}

export interface TooltipData {
  cat: string;
  val: string;
  sub: string;
}

export interface FigureTableColumn {
  label: string;
  num?: boolean;
}
