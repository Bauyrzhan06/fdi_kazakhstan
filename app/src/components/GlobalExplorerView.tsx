import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Globe, Search, Trophy } from 'lucide-react';
import type { Lang, NbkDataset } from '../types';
import { downloadTextFile } from '../utils/analytics';

interface GlobalExplorerViewProps {
  lang: Lang;
  nbk: NbkDataset;
}

const REGION_NAMES_RU: Record<string, string> = {
  EAS: 'Вост. Азия и Тихий океан',
  ECS: 'Европа и Центр. Азия',
  LCN: 'Латинская Америка',
  MEA: 'Ближний Восток и Сев. Африка',
  NAC: 'Северная Америка',
  SAS: 'Южная Азия',
  SSF: 'Африка южнее Сахары',
};

export const GlobalExplorerView: React.FC<GlobalExplorerViewProps> = ({ lang, nbk }) => {
  const years = nbk.world.years;
  const [selectedYear, setSelectedYear] = useState<number>(years[years.length - 1]);
  const [metric, setMetric] = useState<'in' | 'out'>('in');
  const [regionFilter, setRegionFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');

  const yi = years.indexOf(selectedYear);

  const worldTotalM = metric === 'in' ? (nbk.world.world.in[yi] ?? 0) : (nbk.world.world.out[yi] ?? 0);

  const regionChartData = useMemo(() => {
    return nbk.world.regions
      .map(([code, enName, inVec, outVec]) => {
        const valM = metric === 'in' ? (inVec[yi] ?? 0) : (outVec[yi] ?? 0);
        return {
          code,
          name: lang === 'ru' ? (REGION_NAMES_RU[code] ?? enName) : enName,
          valB: Number((valM / 1000).toFixed(1)),
          isEcs: code === 'ECS',
        };
      })
      .sort((a, b) => b.valB - a.valB);
  }, [nbk, metric, yi, lang]);

  const rankedEconomies = useMemo(() => {
    const all = nbk.world.econ
      .map(([iso3, iso2, name, regionId, inVec, outVec]) => {
        const curM = metric === 'in' ? inVec[yi] : outVec[yi];
        const prevM = yi > 0 ? (metric === 'in' ? inVec[yi - 1] : outVec[yi - 1]) : null;
        return {
          iso3,
          iso2,
          name,
          regionId,
          curM,
          prevM,
          deltaM: curM != null && prevM != null ? curM - prevM : null,
          shareGlobal: worldTotalM > 0 && curM != null ? (curM / worldTotalM) * 100 : 0,
        };
      })
      .filter((e) => e.curM !== null && e.curM !== undefined)
      .sort((a, b) => (b.curM ?? -1e12) - (a.curM ?? -1e12))
      .map((e, idx) => ({ ...e, globalRank: idx + 1 }));

    const kaz = all.find((e) => e.iso3 === 'KAZ') ?? null;

    const q = search.trim().toLowerCase();
    const filtered = all.filter((e) => {
      if (regionFilter !== 'ALL' && e.regionId !== regionFilter) return false;
      if (!q) return true;
      return e.name.toLowerCase().includes(q) || e.iso3.toLowerCase().includes(q);
    });

    return { totalTracked: all.length, kaz, filtered };
  }, [nbk, metric, yi, regionFilter, search, worldTotalM]);

  const fmtM = (v: number | null) => {
    if (v === null || Number.isNaN(v)) return '—';
    const abs = Math.abs(v);
    const sign = v < 0 ? '-' : '';
    if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}T`;
    if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(2)}B`;
    return `${sign}$${abs.toFixed(1)}M`;
  };

  const tooltipStyle = {
    backgroundColor: 'var(--tooltip-bg)',
    border: '1px solid var(--tooltip-border)',
    borderRadius: '10px',
    fontSize: '12px',
    color: 'var(--text-primary)',
  };

  const handleExport = () => {
    const lines = ['GlobalRank,ISO3,Economy,Region,Value_USD_M,GlobalShare_Pct'].concat(
      rankedEconomies.filtered.map(
        (e) => `${e.globalRank},${e.iso3},"${e.name}",${e.regionId},${e.curM ?? ''},${e.shareGlobal.toFixed(3)}`,
      ),
    );
    downloadTextFile(`world_bank_fdi_${metric}_${selectedYear}_203economies.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="term-panel p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-cyan)]">
              {lang === 'en'
                ? `WORLD BANK GLOBAL FDI MONITOR · ${nbk.world.econ.length} ECONOMIES (${years[0]}–${years[years.length - 1]})`
                : `ГЛОБАЛЬНЫЙ МОНИТОР ПИИ ВСЕМИРНОГО БАНКА · ${nbk.world.econ.length} ЭКОНОМИК (${years[0]}–${years[years.length - 1]})`}
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)] mt-1">
              {lang === 'en'
                ? 'Global FDI Capital Flows & World Bank Regional Rankings'
                : 'Мировые потоки ПИИ: лидеры-получатели, инвесторы и регионы'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-panel-alt)] text-xs">
              <button
                onClick={() => setMetric('in')}
                className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                  metric === 'in'
                    ? 'bg-[var(--accent-teal)] text-white'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {lang === 'en' ? 'Recipients (Inflows)' : 'Получатели (Приток)'}
              </button>
              <button
                onClick={() => setMetric('out')}
                className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                  metric === 'out'
                    ? 'bg-[var(--gold)] text-[#003318]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {lang === 'en' ? 'Investors (Outflows)' : 'Инвесторы (Отток)'}
              </button>
            </div>

            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="term-input px-3 py-1.5 font-mono text-xs font-semibold"
            >
              {years.slice().reverse().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>

            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-alt)] hover:border-[var(--accent-teal)] text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
        </div>

        {/* Top Spotlight Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-2 border-t term-divider">
          <div className="term-panel-alt p-3.5">
            <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase">
              {lang === 'en' ? `World Total (${selectedYear})` : `Мир всего (${selectedYear})`}
            </div>
            <div className="mt-1 text-xl font-bold font-mono text-[var(--text-primary)]">
              {fmtM(worldTotalM)}
            </div>
            <div className="text-[11px] text-[var(--text-muted)] font-mono">
              {metric === 'in' ? 'BX.KLT.DINV.CD.WD' : 'BM.KLT.DINV.CD.WD'}
            </div>
          </div>

          <div className="term-panel-alt p-3.5">
            <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[var(--accent-gold)]" />
              {lang === 'en' ? 'Global #1 Leader' : 'Лидер #1 в мире'}
            </div>
            <div className="mt-1 text-xl font-bold text-[var(--accent-teal)] truncate">
              {rankedEconomies.filtered[0]?.name ?? '—'}
            </div>
            <div className="text-[11px] font-mono text-[var(--text-muted)]">
              {fmtM(rankedEconomies.filtered[0]?.curM ?? null)}
            </div>
          </div>

          <div className="term-panel-alt p-3.5 border-[var(--accent-gold)]/40">
            <div className="text-[11px] font-mono text-[var(--accent-gold)] uppercase flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              {lang === 'en' ? 'Kazakhstan Global Position' : 'Позиция Казахстана в мире'}
            </div>
            <div className="mt-1 text-xl font-bold font-mono text-[var(--text-primary)]">
              {rankedEconomies.kaz ? `#${rankedEconomies.kaz.globalRank} / ${rankedEconomies.totalTracked}` : '—'}
            </div>
            <div className="text-[11px] font-mono text-[var(--text-muted)]">
              {rankedEconomies.kaz ? fmtM(rankedEconomies.kaz.curM) : '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Regional Breakdown + 203-Economy Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 term-panel p-5 space-y-3">
          <h2 className="text-sm font-bold text-[var(--text-primary)]">
            {lang === 'en'
              ? `World Bank Regions (${selectedYear}, $B)`
              : `Регионы Всемирного банка (${selectedYear}, $ млрд)`}
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            {lang === 'en'
              ? 'Europe & Central Asia (ECS) highlighted in gold.'
              : 'Европа и Центральная Азия (ECS) выделены золотым.'}
          </p>
          <div className="h-[340px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionChartData} layout="vertical" margin={{ top: 6, right: 18, left: 10, bottom: 6 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `$${v}B`} />
                <YAxis type="category" dataKey="name" width={138} tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toFixed(1)}B`]} />
                <Bar dataKey="valB" radius={[0, 5, 5, 0]} barSize={22}>
                  {regionChartData.map((r) => (
                    <Cell key={r.code} fill={r.isEcs ? '#cca25e' : '#00803d'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-7 term-panel p-5 space-y-3 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setRegionFilter('ALL')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                  regionFilter === 'ALL'
                    ? 'bg-[var(--accent-teal)] text-white'
                    : 'bg-[var(--bg-panel-alt)] text-[var(--text-muted)]'
                }`}
              >
                {lang === 'en' ? 'All' : 'Все'}
              </button>
              {nbk.world.regions.map(([code]) => (
                <button
                  key={code}
                  onClick={() => setRegionFilter(code)}
                  className={`px-2 py-1 rounded-md font-mono text-[11px] font-semibold cursor-pointer ${
                    regionFilter === code
                      ? 'bg-[var(--accent-teal)] text-white'
                      : 'bg-[var(--bg-panel-alt)] text-[var(--text-muted)]'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <div className="relative w-48">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'en' ? 'Find country...' : 'Поиск страны...'}
                className="term-input w-full pl-8 pr-2.5 py-1 text-xs"
              />
            </div>
          </div>

          <div className="overflow-x-auto max-h-[385px]">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 bg-[var(--bg-panel)] border-b term-divider text-[var(--text-muted)] font-mono text-[11px]">
                <tr>
                  <th className="py-2 pr-2">#</th>
                  <th className="py-2 pr-3">{lang === 'en' ? 'Economy' : 'Экономика'}</th>
                  <th className="py-2 px-2">Reg</th>
                  <th className="py-2 px-2 text-right">{selectedYear}</th>
                  <th className="py-2 px-2 text-right">Δ YoY</th>
                  <th className="py-2 pl-2 pr-3 text-right whitespace-nowrap">{lang === 'en' ? 'World %' : '% мира'}</th>
                </tr>
              </thead>
              <tbody className="divide-y term-divider">
                {rankedEconomies.filtered.slice(0, 60).map((e) => {
                  const isKaz = e.iso3 === 'KAZ';
                  return (
                    <tr
                      key={e.iso3}
                      className={
                        isKaz
                          ? 'bg-[var(--accent-gold-soft)] font-semibold'
                          : 'hover:bg-[var(--bg-hover)] transition'
                      }
                    >
                      <td className="py-2 pr-2 font-mono text-[var(--text-muted)]">{e.globalRank}</td>
                      <td className="py-2 pr-3 text-[var(--text-primary)]">
                        <span className="font-mono text-[10px] text-[var(--text-muted)] mr-2">{e.iso3}</span>
                        {e.name}
                      </td>
                      <td className="py-2 px-2 font-mono text-[10px] text-[var(--text-muted)]">{e.regionId}</td>
                      <td className="py-2 px-2 text-right font-mono font-semibold text-[var(--text-primary)]">
                        {fmtM(e.curM)}
                      </td>
                      <td
                        className={`py-2 px-2 text-right font-mono ${
                          (e.deltaM ?? 0) >= 0 ? 'text-[var(--accent-teal)]' : 'text-[var(--accent-rose)]'
                        }`}
                      >
                        {e.deltaM !== null ? `${e.deltaM >= 0 ? '+' : ''}${fmtM(e.deltaM)}` : '—'}
                      </td>
                      <td className="py-2 pl-2 pr-3 text-right font-mono text-[var(--text-secondary)]">
                        {e.shareGlobal.toFixed(2)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
