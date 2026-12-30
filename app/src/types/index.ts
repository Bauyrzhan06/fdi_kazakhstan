export type Lang = 'en' | 'ru';

export type ThemeMode = 'dark' | 'light';

export type NavTab =
  | 'home'
  | 'nbk-macro'
  | 'investors'
  | 'dashboard'
  | 'world'
  | 'baiterek'
  | 'analytics'
  | 'repos'
  | 'workbench';

export interface LocalizedText {
  en: string;
  ru: string;
}

export type RepoSection = 'api' | 'datasets' | 'analysis';

export interface RepoItem {
  id: string;
  name: string;
  url: string;
  section: RepoSection;
  stars?: number;
  official?: boolean;
  badges: string[];
  description: LocalizedText;
  baiterekUseCase: LocalizedText;
  snippetKey?: string;
}

export type IndicatorFormat = 'usd' | 'percent' | 'index';

export interface WdiIndicator {
  code: string;
  isCoreFdi: boolean;
  format: IndicatorFormat;
  portalUrl: string;
  name: LocalizedText;
  shortName: LocalizedText;
  methodology: LocalizedText;
  baiterekRelevance: LocalizedText;
}

export interface CountryMeta {
  iso3: string;
  name: LocalizedText;
  group: 'focus' | 'central-asia' | 'peers' | 'global';
  color: string;
}

export interface WdiSnapshot {
  fetchedAt: string;
  source: string;
  lastUpdated: Record<string, string>;
  data: Record<string, Record<string, Record<string, number>>>;
}

/* Official National Bank of Kazakhstan + 203-Economy Global Dataset from FDI-Kazakhstan */
export interface NbkDataset {
  meta: {
    updated: string;
    next: string;
    source: string;
  };
  pos: {
    dates: string[];
    net: Array<number | null>;
    out: Array<number | null>;
    out_eq: Array<number | null>;
    out_debt: Array<number | null>;
    in: Array<number | null>;
    in_eq: Array<number | null>;
    in_debt: Array<number | null>;
    in_debt_parent: Array<number | null>;
  };
  flows: {
    years: number[];
    quarters: string[];
    y: Record<string, Array<number | null>>;
    q: Record<string, Array<number | null>>;
  };
  income: {
    years: number[];
    y: Record<string, Array<number | null>>;
    q: Record<string, Array<number | null>>;
  };
  wb: {
    years: number[];
    updated: string;
    countries: Record<string, { name: string; v: Array<number | null> }>;
    groups: Array<{ id: string; name: string; codes: string[] }>;
  };
  world: {
    years: number[];
    updated: string;
    world: { in: Array<number | null>; out: Array<number | null> };
    regions: Array<[string, string, Array<number | null>, Array<number | null>]>;
    econ: Array<[string, string, string, string, Array<number | null>, Array<number | null>]>;
  };
  gross: {
    hubs: string[];
    in: {
      nq: number;
      cty: { years: number[]; rows: Array<[string, Array<number | null>]>; total: Array<number | null> };
      ind: { years: number[]; rows: Array<[string, string, string, Array<number | null>]>; total: Array<number | null> };
      reg: { years: number[]; rows: Array<[string, Array<number | null>, number]>; total: Array<number | null> };
    };
    out: {
      nq: number;
      cty: { years: number[]; rows: Array<[string, Array<number | null>]>; total: Array<number | null> };
      ind: { years: number[]; rows: Array<[string, string, string, Array<number | null>]>; total: Array<number | null> };
    };
  };
}

export interface OlsResult {
  slope: number;
  intercept: number;
  rSquared: number;
  pearsonR: number;
  tStat: number;
  n: number;
  points: Array<{
    x: number;
    y: number;
    label: string;
    predicted: number;
    residual: number;
    highlight?: boolean;
  }>;
}

export interface OutlierPoint {
  year: string;
  fdiUsd: number;
  fdiPctGdp: number | null;
  gdpGrowth: number | null;
  inflation: number | null;
  zScore: number;
  isOutlier: boolean;
  direction: 'surge' | 'shock' | 'normal';
}

export type SectorId =
  | 'manufacturing'
  | 'agro'
  | 'energy-esg'
  | 'infrastructure'
  | 'tech-vc'
  | 'export-sme';

export interface ProjectInput {
  projectName: string;
  sector: SectorId;
  capexUsdM: number;
  foreignEquityPct: number;
  exportSharePct: number;
  region: string;
  riskSensitivity: 'low' | 'medium' | 'high';
  esgAligned: boolean;
}
