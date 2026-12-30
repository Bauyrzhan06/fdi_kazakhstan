import type { IndicatorFormat, OlsResult, OutlierPoint, WdiSnapshot } from '../types';

export function formatIndicatorValue(val: number | null | undefined, format: IndicatorFormat, compact = true): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '—';
  if (format === 'usd') {
    const abs = Math.abs(val);
    const sign = val < 0 ? '-' : '';
    if (compact) {
      if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
      if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
      if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(1)}M`;
      if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
    }
    return `${sign}$${abs.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
  }
  if (format === 'percent') {
    return `${val.toFixed(2)}%`;
  }
  return val.toFixed(2);
}

export function getLatestValue(
  snapshot: WdiSnapshot,
  indicator: string,
  iso3: string,
): { year: string; value: number } | null {
  const series = snapshot.data[indicator]?.[iso3];
  if (!series) return null;
  const years = Object.keys(series).sort((a, b) => Number(b) - Number(a));
  for (const y of years) {
    const v = series[y];
    if (v !== null && v !== undefined && !Number.isNaN(v)) {
      return { year: y, value: v };
    }
  }
  return null;
}

export function getPreviousValue(
  snapshot: WdiSnapshot,
  indicator: string,
  iso3: string,
  beforeYear: string,
): { year: string; value: number } | null {
  const series = snapshot.data[indicator]?.[iso3];
  if (!series) return null;
  const years = Object.keys(series)
    .filter((y) => Number(y) < Number(beforeYear))
    .sort((a, b) => Number(b) - Number(a));
  for (const y of years) {
    const v = series[y];
    if (v !== null && v !== undefined && !Number.isNaN(v)) {
      return { year: y, value: v };
    }
  }
  return null;
}

export function computeOlsRegression(
  rawPoints: Array<{ x: number; y: number; label: string; highlight?: boolean }>,
): OlsResult | null {
  const valid = rawPoints.filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
  const n = valid.length;
  if (n < 3) return null;

  const meanX = valid.reduce((s, p) => s + p.x, 0) / n;
  const meanY = valid.reduce((s, p) => s + p.y, 0) / n;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (const p of valid) {
    const dx = p.x - meanX;
    const dy = p.y - meanY;
    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  if (sxx === 0) return null;

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const pearsonR = syy === 0 ? 0 : sxy / Math.sqrt(sxx * syy);
  const rSquared = pearsonR * pearsonR;

  let sse = 0;
  const points = valid.map((p) => {
    const predicted = intercept + slope * p.x;
    const residual = p.y - predicted;
    sse += residual * residual;
    return { ...p, predicted, residual };
  });

  const seSlope = n > 2 ? Math.sqrt(sse / (n - 2) / sxx) : 0;
  const tStat = seSlope > 0 ? slope / seSlope : 0;

  return { slope, intercept, rSquared, pearsonR, tStat, n, points };
}

export function detectOutliers(
  snapshot: WdiSnapshot,
  iso3: string,
  zThreshold = 1.45,
): OutlierPoint[] {
  const fdiUsdSeries = snapshot.data['BX.KLT.DINV.CD.WD']?.[iso3] ?? {};
  const fdiPctSeries = snapshot.data['BX.KLT.DINV.WD.GD.ZS']?.[iso3] ?? {};
  const gdpSeries = snapshot.data['NY.GDP.MKTP.KD.ZG']?.[iso3] ?? {};
  const cpiSeries = snapshot.data['FP.CPI.TOTL.ZG']?.[iso3] ?? {};

  const years = Object.keys(fdiUsdSeries).sort((a, b) => Number(a) - Number(b));
  const values = years.map((y) => fdiUsdSeries[y]).filter((v) => Number.isFinite(v));
  if (values.length < 4) return [];

  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((a, v) => a + (v - mean) ** 2, 0) / values.length;
  const std = Math.sqrt(variance) || 1;

  return years.map((year) => {
    const fdiUsd = fdiUsdSeries[year];
    const zScore = Number(((fdiUsd - mean) / std).toFixed(2));
    const isOutlier = Math.abs(zScore) >= zThreshold;
    const direction: OutlierPoint['direction'] = !isOutlier
      ? 'normal'
      : zScore > 0
        ? 'surge'
        : 'shock';
    return {
      year,
      fdiUsd,
      fdiPctGdp: fdiPctSeries[year] ?? null,
      gdpGrowth: gdpSeries[year] ?? null,
      inflation: cpiSeries[year] ?? null,
      zScore,
      isOutlier,
      direction,
    };
  });
}

export async function fetchWorldBankLive(
  countries: string[],
  indicator: string,
  startYear: number,
  endYear: number,
): Promise<{ lastUpdated: string; byCountry: Record<string, Record<string, number>>; rawRows: Array<Record<string, unknown>> }> {
  const isoList = countries.join(';');
  const url = `https://api.worldbank.org/v2/country/${isoList}/indicator/${indicator}?format=json&date=${startYear}:${endYear}&per_page=1000`;
  const resp = await fetch(url);
  if (!resp.ok) {
    throw new Error(`World Bank API HTTP ${resp.status}`);
  }
  const json = await resp.json();
  const meta = Array.isArray(json) && json[0] ? json[0] : {};
  const rows: Array<Record<string, unknown>> = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];

  const byCountry: Record<string, Record<string, number>> = {};
  for (const row of rows) {
    const iso3 = String(row.countryiso3code ?? '');
    const date = String(row.date ?? '');
    const val = row.value;
    if (iso3 && date && typeof val === 'number' && Number.isFinite(val)) {
      if (!byCountry[iso3]) byCountry[iso3] = {};
      byCountry[iso3][date] = Number(val.toFixed(4));
    }
  }
  return {
    lastUpdated: String(meta.lastupdated ?? ''),
    byCountry,
    rawRows: rows,
  };
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generateCodeSnippet(
  tool: string,
  indicators: string[],
  countries: string[],
  startYear: number,
  endYear: number,
): { language: string; filename: string; code: string } {
  const indListPy = indicators.map((i) => `'${i}'`).join(', ');
  const ctryListPy = countries.map((c) => `'${c}'`).join(', ');
  const primaryInd = indicators[0] || 'BX.KLT.DINV.CD.WD';
  const isoSemicolon = countries.join(';');

  switch (tool) {
    case 'data360-mcp':
      return {
        language: 'json',
        filename: 'baiterek-data360-mcp.json',
        code: `// 1. Add World Bank Official Data360 MCP Server (github.com/worldbank/data360-mcp)
{
  "mcpServers": {
    "worldbank-data360": {
      "command": "uvx",
      "args": ["worldbank-data360-mcp"]
    }
  }
}

// 2. Example Baiterek Analyst Prompt for your AI Agent:
// "Using worldbank-data360, fetch ${indicators.join(', ')}
//  for ${countries.join(', ')} from ${startYear} to ${endYear}.
//  Compare Kazakhstan's FDI inflows (% GDP & current US$) against peers
//  and summarize takeaways for Baiterek Investment Committee."`,
      };

    case 'wbgapi':
      return {
        language: 'python',
        filename: 'baiterek_wbgapi_fdi.py',
        code: `# pip install wbgapi pandas
# Repo: https://github.com/tgherzog/wbgapi
import wbgapi as wb
import pandas as pd

INDICATORS = [${indListPy}]
COUNTRIES = [${ctryListPy}]

df = wb.data.DataFrame(
    INDICATORS,
    economy=COUNTRIES,
    time=range(${startYear}, ${endYear + 1}),
    labels=True,
)

print("Baiterek FDI Benchmark Table:")
print(df.head(15))
df.to_csv("baiterek_fdi_wbgapi.csv")`,
      };

    case 'wbdata':
      return {
        language: 'python',
        filename: 'baiterek_wbdata_fdi.py',
        code: `# pip install wbdata pandas
# Repo: https://github.com/OliverSherouse/wbdata
import datetime
import wbdata

indicators = {
${indicators.map((i) => `    "${i}": "${i}",`).join('\n')}
}

df = wbdata.get_dataframe(
    indicators,
    country=[${ctryListPy}],
    date=(datetime.datetime(${startYear}, 1, 1), datetime.datetime(${endYear}, 1, 1)),
)
df = df.sort_index()
print(df.tail(15))
df.to_excel("baiterek_fdi_wbdata.xlsx")`,
      };

    case 'world_bank_data':
      return {
        language: 'python',
        filename: 'baiterek_world_bank_data.py',
        code: `# pip install world_bank_data pandas
# Repo: https://github.com/mwouts/world_bank_data
import world_bank_data as wb

series = wb.get_series(
    "${primaryInd}",
    country=[${ctryListPy}],
    date="${startYear}:${endYear}",
    simplify_index=True,
)
df = series.unstack(level=0)
print(df.tail(10))
df.to_csv("baiterek_${primaryInd.toLowerCase()}.csv")`,
      };

    case 'wdi-r':
      return {
        language: 'r',
        filename: 'baiterek_wdi_fdi.R',
        code: `# install.packages("WDI")
# Repo: https://github.com/vincentarelbundock/WDI
library(WDI)

fdi_data <- WDI(
  country = c(${countries.map((c) => `"${c}"`).join(', ')}),
  indicator = c(${indicators.map((i) => `"${i}"`).join(', ')}),
  start = ${startYear},
  end = ${endYear},
  extra = TRUE
)

print(head(fdi_data, 15))
write.csv(fdi_data, "baiterek_fdi_wdi.csv", row.names = FALSE)`,
      };

    case 'wbstats-r':
      return {
        language: 'r',
        filename: 'baiterek_wbstats_fdi.R',
        code: `# install.packages("wbstats")
# Repo: https://github.com/gshs-ornl/wbstats
library(wbstats)

cache <- wb_cache()
fdi_df <- wb_data(
  indicator = c(${indicators.map((i) => `"${i}"`).join(', ')}),
  country = c(${countries.map((c) => `"${c}"`).join(', ')}),
  start_date = ${startYear},
  end_date = ${endYear},
  cache = cache
)

print(head(fdi_df, 15))`,
      };

    case 'sqlite':
      return {
        language: 'sql',
        filename: 'baiterek_wdi_sqlite.sql',
        code: `-- Local SQLite WDI Database (Zero-API Latency for Intranet BI)
-- Repo: https://github.com/phiresky/world-development-indicators-sqlite
SELECT
    c.CountryCode,
    c.ShortName AS Country,
    i.IndicatorCode,
    i.IndicatorName,
    d.Year,
    ROUND(d.Value, 2) AS Value
FROM Indicators d
JOIN Country c ON d.CountryCode = c.CountryCode
JOIN Series i ON d.IndicatorCode = i.SeriesCode
WHERE d.CountryCode IN (${ctryListPy})
  AND d.IndicatorCode IN (${indListPy})
  AND d.Year BETWEEN ${startYear} AND ${endYear}
ORDER BY d.CountryCode, d.Year DESC;`,
      };

    default:
      return {
        language: 'bash',
        filename: 'baiterek_wb_api.sh',
        code: `# Direct World Bank REST API v2 (No API key required, CORS enabled)
curl -s "https://api.worldbank.org/v2/country/${isoSemicolon}/indicator/${primaryInd}?format=json&date=${startYear}:${endYear}&per_page=1000" | jq '.[1][:10]'`,
      };
  }
}
