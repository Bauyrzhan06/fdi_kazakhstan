import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Download,
  ExternalLink,
  Info,
  Printer,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import type { Lang, NavTab, NbkDataset, WdiSnapshot } from '../types';
import { CORE_FDI_INDICATORS, COUNTRIES, COUNTRY_MAP } from '../data/catalog';
import {
  downloadTextFile,
  formatIndicatorValue,
  getLatestValue,
} from '../utils/analytics';

interface ExecutiveDashboardProps {
  lang: Lang;
  snapshot: WdiSnapshot;
  nbk: NbkDataset;
  isSyncing: boolean;
  onSyncLive: () => void;
  onNavigate: (tab: NavTab) => void;
}

const PRESET_GROUPS: Record<string, { label: { en: string; ru: string }; codes: string[] }> = {
  centralAsia: {
    label: { en: 'Central Asia & Caucasus', ru: 'ЦА и Кавказ' },
    codes: ['KAZ', 'UZB', 'AZE', 'GEO', 'KGZ'],
  },
  industrialPeers: {
    label: { en: 'Industrial & Resource Peers', ru: 'Индустр. аналоги' },
    codes: ['KAZ', 'POL', 'MYS', 'CHL', 'TUR', 'ARE'],
  },
  leaders: {
    label: { en: 'KAZ vs Regional Leaders', ru: 'РК и лидеры' },
    codes: ['KAZ', 'UZB', 'TUR', 'ARE', 'MYS'],
  },
};

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = ({
  lang,
  snapshot,
  nbk,
  isSyncing,
  onSyncLive,
  onNavigate,
}) => {
  const [selectedIndicator, setSelectedIndicator] = useState<string>('BX.KLT.DINV.CD.WD');
  const [selectedCountries, setSelectedCountries] = useState<string[]>([
    'KAZ',
    'UZB',
    'AZE',
    'GEO',
    'MYS',
  ]);
  const [startYear, setStartYear] = useState<number>(2010);
  const [endYear, setEndYear] = useState<number>(2025);
  const [chartType, setChartType] = useState<'line' | 'area'>('line');

  const activeInd =
    CORE_FDI_INDICATORS.find((i) => i.code === selectedIndicator) ?? CORE_FDI_INDICATORS[0];

  // Unified NBK + World Bank Headline Metrics
  const headlines = useMemo(() => {
    const posIdx = nbk.pos.dates.length - 1;
    const flowIdx = nbk.flows.years.length - 1;
    const latestStockB = (nbk.pos.in[posIdx] ?? 0) / 1000;
    const latestGrossInB = (nbk.flows.y.gross_in[flowIdx] ?? 0) / 1000;
    const latestIncomeB = (nbk.income.y.in[flowIdx] ?? 0) / 1000;
    const latestWdiNet = getLatestValue(snapshot, 'BX.KLT.DINV.CD.WD', 'KAZ');

    const kazSeries = snapshot.data['BX.KLT.DINV.CD.WD']?.['KAZ'] ?? {};
    const last5 = Object.keys(kazSeries)
      .sort((a, b) => Number(b) - Number(a))
      .slice(0, 5);
    const fiveYrNetSum = last5.reduce((s, y) => s + (kazSeries[y] ?? 0), 0);

    return {
      stockDate: nbk.pos.dates[posIdx],
      latestStockB,
      flowYear: nbk.flows.years[flowIdx],
      latestGrossInB,
      latestIncomeB,
      latestWdiNet,
      fiveYrNetSum,
      econCount: nbk.world.econ.length,
    };
  }, [nbk, snapshot]);

  // Multi-country World Bank time series
  const timeSeriesData = useMemo(() => {
    const rows: Array<Record<string, string | number | null>> = [];
    for (let y = startYear; y <= endYear; y++) {
      const yr = String(y);
      const row: Record<string, string | number | null> = { year: yr };
      let hasAny = false;
      for (const iso of selectedCountries) {
        const val = snapshot.data[selectedIndicator]?.[iso]?.[yr];
        if (val !== undefined && val !== null) {
          row[iso] =
            activeInd.format === 'usd' ? Number((val / 1e9).toFixed(3)) : Number(val.toFixed(2));
          hasAny = true;
        } else {
          row[iso] = null;
        }
      }
      if (hasAny) rows.push(row);
    }
    return rows;
  }, [snapshot, selectedIndicator, selectedCountries, startYear, endYear, activeInd.format]);

  // NBK Gross vs Net Bridge (2014-2025)
  const nbkGrossNetData = useMemo(() => {
    return nbk.flows.years
      .map((yr, i) => ({
        year: String(yr),
        grossInB: Number(((nbk.flows.y.gross_in[i] ?? 0) / 1000).toFixed(2)),
        netInB: Number(((nbk.flows.y.in[i] ?? 0) / 1000).toFixed(2)),
        incomeB: Number(((nbk.income.y.in[i] ?? 0) / 1000).toFixed(2)),
      }))
      .filter((r) => Number(r.year) >= 2014);
  }, [nbk]);

  // Peer Ranking: 5-year avg FDI % of GDP
  const peerRankingData = useMemo(() => {
    return COUNTRIES.filter((c) => c.iso3 !== 'WLD')
      .map((c) => {
        const series = snapshot.data['BX.KLT.DINV.WD.GD.ZS']?.[c.iso3] ?? {};
        const yrs = Object.keys(series)
          .sort((a, b) => Number(b) - Number(a))
          .slice(0, 5);
        const avg = yrs.length > 0 ? yrs.reduce((s, y) => s + series[y], 0) / yrs.length : 0;
        return {
          iso3: c.iso3,
          name: c.name[lang],
          avgPctGdp: Number(avg.toFixed(2)),
          isKaz: c.iso3 === 'KAZ',
        };
      })
      .sort((a, b) => b.avgPctGdp - a.avgPctGdp);
  }, [snapshot, lang]);

  const toggleCountry = (iso3: string) => {
    setSelectedCountries((prev) =>
      prev.includes(iso3)
        ? prev.length > 1
          ? prev.filter((c) => c !== iso3)
          : prev
        : [...prev, iso3],
    );
  };

  const handleExportCsv = () => {
    const header = ['Year', ...selectedCountries].join(',');
    const lines = timeSeriesData.map((row) =>
      [row.year, ...selectedCountries.map((c) => row[c] ?? '')].join(','),
    );
    downloadTextFile(
      `baiterek_${selectedIndicator}_${startYear}_${endYear}.csv`,
      [header, ...lines].join('\n'),
      'text/csv;charset=utf-8',
    );
  };

  const yAxisSuffix = activeInd.format === 'usd' ? 'B' : '%';
  const yAxisPrefix = activeInd.format === 'usd' ? '$' : '';

  const tooltipStyle = {
    backgroundColor: 'var(--tooltip-bg)',
    border: '1px solid var(--tooltip-border)',
    borderRadius: '10px',
    fontSize: '12px',
    color: 'var(--text-primary)',
  };

  return (
    <div className="space-y-5">
      {/* Compact Command Header Strip (distinct from comtrade hero!) */}
      <div className="term-panel p-5 relative overflow-hidden">
        <div
          className="absolute inset-y-0 right-0 w-72 pointer-events-none opacity-25"
          style={{
            background:
              'radial-gradient(circle at 85% 30%, rgba(20, 184, 166, 0.45), transparent 65%)',
          }}
        />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[var(--accent-gold)] uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-teal)] animate-pulse" />
              {lang === 'en'
                ? 'BAITEREK CAPITAL INTELLIGENCE · NBK (2005–2026) + WORLD BANK WDI (2000–2025)'
                : 'ТЕРМИНАЛ КАПИТАЛА «БАЙТЕРЕК» · НБРК (2005–2026) + WORLD BANK WDI (2000–2025)'}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)] tracking-tight">
              {lang === 'en'
                ? 'Kazakhstan Foreign Direct Investment Command Center'
                : 'Командный центр аналитики ПИИ Казахстана'}
            </h1>
            <p className="text-xs text-[var(--text-muted)] max-w-2xl">
              {lang === 'en'
                ? 'Unified institutional workbench merging National Bank of Kazakhstan granular FDI position, gross flows, 128 investor nations & 56 sectors with live World Bank WDI/WGI benchmarks.'
                : 'Единая аналитическая система: детальная статистика НБРК (позиция, валовые потоки, 128 стран, 56 отраслей) + живой API Всемирного банка WDI/WGI и подбор инструментов «Байтерека».'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
            <button
              onClick={onSyncLive}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-panel-alt)] border border-[var(--border-strong)] hover:border-[var(--accent-teal)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[var(--accent-teal)] ${isSyncing ? 'animate-spin' : ''}`} />
              {isSyncing
                ? lang === 'en'
                  ? 'Syncing...'
                  : 'Синхр...'
                : lang === 'en'
                  ? 'Sync WB API'
                  : 'Обновить WDI'}
            </button>
            <button
              onClick={() => onNavigate('baiterek')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent-teal)] hover:opacity-90 text-white text-xs font-bold cursor-pointer transition"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              {lang === 'en' ? 'Deal Structurer' : 'Структурировать сделку'}
            </button>
          </div>
        </div>
      </div>

      {/* 4 Unified NBK + World Bank Bento KPI Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <button
          onClick={() => onNavigate('nbk-macro')}
          className="term-panel p-4 text-left hover:border-[var(--accent-teal)] transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[var(--text-muted)]">
            <span>{lang === 'en' ? 'KAZ FDI Stock (NBK)' : 'Накопленные ПИИ (НБРК)'}</span>
            <span className="text-[var(--accent-teal)]">{headlines.stockDate}</span>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-[var(--text-primary)]">
            ${headlines.latestStockB.toFixed(1)}B
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>{lang === 'en' ? '86 quarterly obs.' : '86 кварталов'}</span>
            <span className="inline-flex items-center gap-0.5 text-[var(--accent-teal)] group-hover:translate-x-0.5 transition">
              {lang === 'en' ? 'Position' : 'Позиция'} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </button>

        <button
          onClick={() => onNavigate('investors')}
          className="term-panel p-4 text-left hover:border-[var(--accent-teal)] transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[var(--text-muted)]">
            <span>{lang === 'en' ? `Gross Inflows (${headlines.flowYear})` : `Валовый приток (${headlines.flowYear})`}</span>
            <span className="text-[var(--accent-gold)]">NBK</span>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-[var(--accent-teal)]">
            ${headlines.latestGrossInB.toFixed(1)}B
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>{lang === 'en' ? '128 nations · 56 sectors' : '128 стран · 56 отраслей'}</span>
            <span className="inline-flex items-center gap-0.5 text-[var(--accent-teal)] group-hover:translate-x-0.5 transition">
              {lang === 'en' ? 'Drill down' : 'Детали'} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </button>

        <button
          onClick={() => onNavigate('nbk-macro')}
          className="term-panel p-4 text-left hover:border-[var(--accent-gold)] transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[var(--text-muted)]">
            <span>{lang === 'en' ? `Investor Income (${headlines.flowYear})` : `Доходы инвесторов (${headlines.flowYear})`}</span>
            <span className="text-[var(--accent-cyan)]">NBK</span>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-[var(--accent-gold)]">
            ${headlines.latestIncomeB.toFixed(1)}B
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>{lang === 'en' ? 'Dividends & reinvestment' : 'Дивиденды и реинвест.'}</span>
            <span className="inline-flex items-center gap-0.5 text-[var(--accent-gold)] group-hover:translate-x-0.5 transition">
              {lang === 'en' ? 'Income' : 'Доходы'} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </button>

        <button
          onClick={() => onNavigate('world')}
          className="term-panel p-4 text-left hover:border-[var(--accent-cyan)] transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-[11px] font-mono uppercase text-[var(--text-muted)]">
            <span>{lang === 'en' ? 'WDI Net Inflows (5-Yr)' : 'WDI Чистый приток (5 л.)'}</span>
            <span>{headlines.latestWdiNet?.year ?? '2025'}</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-[var(--text-primary)]">
              {formatIndicatorValue(headlines.fiveYrNetSum, 'usd')}
            </span>
            <span className="text-[11px] font-mono text-[var(--accent-rose)]">
              ({formatIndicatorValue(headlines.latestWdiNet?.value, 'usd')} in {headlines.latestWdiNet?.year})
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span>{headlines.econCount} {lang === 'en' ? 'global economies' : 'экономик мира'}</span>
            <span className="inline-flex items-center gap-0.5 text-[var(--accent-cyan)] group-hover:translate-x-0.5 transition">
              {lang === 'en' ? 'Global' : 'Мир'} <ArrowRight className="w-3 h-3" />
            </span>
          </div>
        </button>
      </div>

      {/* Concise Gross-vs-Net Reconciliation Banner */}
      <div className="term-panel-alt p-3.5 border-l-2 border-l-[var(--accent-gold)] flex items-start gap-3 text-xs text-[var(--text-secondary)]">
        <Info className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <strong className="text-[var(--text-primary)]">
            {lang === 'en' ? 'Why Gross ($20.4B) ≠ Net (-$0.95B): ' : 'Почему валовый ($20,4B) ≠ чистый (-$0,95B): '}
          </strong>
          {lang === 'en'
            ? 'NBK Gross Inflows capture all new incoming foreign capital ($20.4B in 2025), while World Bank WDI Net Inflows deduct intercompany debt repayments from mature extractive consortia. Baiterek’s non-resource investment pipeline directly offsets extractive debt amortization with fresh industrial equity.'
            : 'Валовый приток НБРК учитывает все новые поступления ($20,4 млрд в 2025 г.), тогда как чистый приток WDI вычитает погашения внутрикорпоративных займов зрелых сырьевых консорциумов. Несырьевой портфель «Байтерека» компенсирует этот цикл новым промышленным капиталом.'}
        </div>
      </div>

      {/* Main World Bank WDI Peer Comparison Chart */}
      <div className="term-panel p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-[var(--text-primary)]">{activeInd.name[lang]}</h2>
              <a
                href={activeInd.portalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] px-2 py-0.5 rounded bg-[var(--accent-teal-soft)] text-[var(--accent-teal)] hover:underline"
              >
                {activeInd.code} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 max-w-3xl">
              {activeInd.methodology[lang]}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-panel-alt)] text-xs">
              <button
                onClick={() => setChartType('line')}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  chartType === 'line'
                    ? 'bg-[var(--accent-teal)] text-white'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {lang === 'en' ? 'Line' : 'Линии'}
              </button>
              <button
                onClick={() => setChartType('area')}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  chartType === 'area'
                    ? 'bg-[var(--accent-teal)] text-white'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {lang === 'en' ? 'Area' : 'Область'}
              </button>
            </div>
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-alt)] hover:border-[var(--accent-teal)] text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-alt)] hover:border-[var(--accent-teal)] text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> {lang === 'en' ? 'Print' : 'Печать'}
            </button>
          </div>
        </div>

        {/* All 5 PDF Section 4 Core Indicator Pills */}
        <div className="flex flex-wrap gap-1.5">
          {CORE_FDI_INDICATORS.map((ind) => {
            const active = ind.code === selectedIndicator;
            return (
              <button
                key={ind.code}
                onClick={() => setSelectedIndicator(ind.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)] border-[var(--accent-teal)]'
                    : 'bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span>{ind.shortName[lang]}</span>
                <span className="ml-1.5 font-mono text-[10px] opacity-70">{ind.code}</span>
              </button>
            );
          })}
        </div>

        {/* Country Presets & Selector */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pt-2 border-t term-divider">
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.entries(PRESET_GROUPS).map(([key, grp]) => (
              <button
                key={key}
                onClick={() => setSelectedCountries(grp.codes)}
                className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[var(--bg-panel-alt)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold)] text-[var(--text-secondary)] cursor-pointer"
              >
                {grp.label[lang]}
              </button>
            ))}
            <span className="text-[var(--border-strong)] mx-1">|</span>
            {COUNTRIES.filter((c) => c.iso3 !== 'WLD').map((c) => {
              const selected = selectedCountries.includes(c.iso3);
              return (
                <button
                  key={c.iso3}
                  onClick={() => toggleCountry(c.iso3)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold border cursor-pointer transition ${
                    selected
                      ? 'bg-[var(--bg-hover)] text-[var(--text-primary)] border-[var(--border-strong)]'
                      : 'bg-transparent text-[var(--text-muted)] border-[var(--border-subtle)] opacity-60 hover:opacity-100'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: selected ? c.color : 'var(--text-muted)' }}
                  />
                  {c.iso3}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] shrink-0">
            <select
              value={startYear}
              onChange={(e) => setStartYear(Math.min(Number(e.target.value), endYear - 1))}
              className="term-input px-2 py-1 font-mono text-xs"
            >
              {Array.from({ length: 24 }, (_, idx) => 2000 + idx).map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
            <span>–</span>
            <select
              value={endYear}
              onChange={(e) => setEndYear(Math.max(Number(e.target.value), startYear + 1))}
              className="term-input px-2 py-1 font-mono text-xs"
            >
              {Array.from({ length: 25 }, (_, idx) => 2001 + idx).map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'line' ? (
              <LineChart data={timeSeriesData} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                  tickFormatter={(v) => `${yAxisPrefix}${v}${yAxisSuffix}`}
                />
                <ReferenceLine y={0} stroke="var(--border-strong)" strokeDasharray="4 4" />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value: unknown, name: unknown) => {
                    const num = typeof value === 'number' ? value : Number(value);
                    const iso = String(name);
                    return [
                      `${yAxisPrefix}${Number.isFinite(num) ? num.toFixed(2) : '—'}${yAxisSuffix}`,
                      COUNTRY_MAP[iso]?.name[lang] ?? iso,
                    ];
                  }}
                />
                <Legend
                  formatter={(value) => COUNTRY_MAP[value]?.name[lang] ?? value}
                  wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }}
                />
                {selectedCountries.map((iso) => {
                  const isKaz = iso === 'KAZ';
                  return (
                    <Line
                      key={iso}
                      type="monotone"
                      dataKey={iso}
                      stroke={isKaz ? '#00803d' : (COUNTRY_MAP[iso]?.color ?? '#003318')}
                      strokeWidth={isKaz ? 3.2 : 1.9}
                      dot={isKaz ? { r: 3.5, fill: '#00803d' } : { r: 2 }}
                      connectNulls
                    />
                  );
                })}
              </LineChart>
            ) : (
              <AreaChart data={timeSeriesData} margin={{ top: 8, right: 16, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--chart-axis)' }}
                  tickFormatter={(v) => `${yAxisPrefix}${v}${yAxisSuffix}`}
                />
                <ReferenceLine y={0} stroke="var(--border-strong)" strokeDasharray="4 4" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend formatter={(value) => COUNTRY_MAP[value]?.name[lang] ?? value} wrapperStyle={{ fontSize: '12px' }} />
                {selectedCountries.map((iso) => {
                  const isKaz = iso === 'KAZ';
                  const color = isKaz ? '#00803d' : (COUNTRY_MAP[iso]?.color ?? '#003318');
                  return (
                    <Area
                      key={iso}
                      type="monotone"
                      dataKey={iso}
                      stroke={color}
                      fill={color}
                      fillOpacity={isKaz ? 0.25 : 0.08}
                      strokeWidth={isKaz ? 2.8 : 1.6}
                      connectNulls
                    />
                  );
                })}
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom 2-Column Bento: NBK Gross vs Net + Peer Ranking */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="term-panel p-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {lang === 'en'
                ? 'Kazakhstan NBK: Gross Inflows vs. Investor Income vs. Net Inflows ($B)'
                : 'НБРК: Валовый приток, доходы инвесторов и чистый приток ($ млрд)'}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {lang === 'en'
                ? 'Real 2014–2025 NBK series showing resilience of gross inflows (~$20B+) vs. net debt cycle'
                : 'Реальные данные НБРК (2014–2025): устойчивость валового притока (~$20+ млрд) vs чистый поток'}
            </p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={nbkGrossNetData} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `$${v}B`} />
                <ReferenceLine y={0} stroke="var(--border-strong)" />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toFixed(2)}B`]} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="grossInB"
                  name={lang === 'en' ? 'Gross Inflows ($B)' : 'Валовый приток ($ млрд)'}
                  fill="#00803d"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="incomeB"
                  name={lang === 'en' ? 'Investor Income ($B)' : 'Доходы инвесторов ($ млрд)'}
                  fill="#cca25e"
                  radius={[3, 3, 0, 0]}
                />
                <Line
                  type="monotone"
                  dataKey="netInB"
                  name={lang === 'en' ? 'Net Inflows ($B)' : 'Чистый приток ($ млрд)'}
                  stroke="#003318"
                  strokeWidth={2.4}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="term-panel p-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {lang === 'en'
                ? 'Peer Benchmark: 5-Year Average FDI Inflows (% of GDP)'
                : 'Бенчмарк: Средний приток ПИИ за 5 лет (% ВВП)'}
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              {lang === 'en'
                ? 'World Bank BX.KLT.DINV.WD.GD.ZS · Kazakhstan highlighted in sovereign teal'
                : 'World Bank BX.KLT.DINV.WD.GD.ZS · Казахстан выделен бирюзовым'}
            </p>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={peerRankingData} layout="vertical" margin={{ top: 4, right: 20, left: 16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="name" width={110} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <ReferenceLine x={0} stroke="var(--border-strong)" />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${Number(v).toFixed(2)}% GDP`]} />
                <Bar dataKey="avgPctGdp" radius={[0, 4, 4, 0]} barSize={16}>
                  {peerRankingData.map((entry) => (
                    <Cell
                      key={entry.iso3}
                      fill={entry.isKaz ? '#00803d' : entry.avgPctGdp < 0 ? '#64748B' : '#003318'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
