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
import {
  Building2,
  ChevronDown,
  ChevronRight,
  Download,
  Filter,
  Globe2,
  MapPin,
  Search,
} from 'lucide-react';
import type { Lang, NbkDataset } from '../types';
import { downloadTextFile } from '../utils/analytics';

interface InvestorsViewProps {
  lang: Lang;
  nbk: NbkDataset;
}

type Lens = 'countries' | 'sectors' | 'regions';

const SECTOR_SHORT_EN: Record<string, string> = {
  A: 'Agriculture, Forestry & Fishing',
  B: 'Mining & Quarrying',
  C: 'Manufacturing',
  D: 'Electricity, Gas & Steam',
  E: 'Water Supply & Waste',
  F: 'Construction',
  G: 'Wholesale & Retail Trade',
  H: 'Transport & Warehousing',
  I: 'Accommodation & Food',
  J: 'Information & Telecom',
  K: 'Finance & Insurance',
  L: 'Real Estate',
  M: 'Professional & Scientific',
  N: 'Administrative Services',
  O: 'Public Administration',
  P: 'Education & Health',
  S: 'Other Services',
  T: 'Households',
  U: 'Unclassified',
  Z: 'Unclassified',
};

const SECTOR_SHORT_RU: Record<string, string> = {
  A: 'Сельское хозяйство',
  B: 'Горнодобывающая пром.',
  C: 'Обрабатывающая пром.',
  D: 'Электроэнергия и газ',
  E: 'Водоснабжение и отходы',
  F: 'Строительство',
  G: 'Оптовая и розничная торговля',
  H: 'Транспорт и складирование',
  I: 'Гостиницы и общепит',
  J: 'Информация и связь',
  K: 'Финансы и страхование',
  L: 'Недвижимость',
  M: 'Проф. и научная деят.',
  N: 'Административные услуги',
  O: 'Госуправление',
  P: 'Образование и медицина',
  S: 'Прочие услуги',
  T: 'Домашние хозяйства',
  U: 'Не классифицировано',
  Z: 'Не классифицировано',
};

export const InvestorsView: React.FC<InvestorsViewProps> = ({ lang, nbk }) => {
  const years = nbk.gross.in.cty.years;
  const nq = nbk.gross.in.nq;
  const partialLast = nq > 0 && nq < 4;
  const defaultYear = partialLast ? years[years.length - 2] : years[years.length - 1];

  const [selectedYear, setSelectedYear] = useState<number>(defaultYear);
  const [direction, setDirection] = useState<'in' | 'out'>('in');
  const [lens, setLens] = useState<Lens>('countries');
  const [excludeHubs, setExcludeHubs] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [expandedSectors, setExpandedSectors] = useState<Record<string, boolean>>({});

  const hubSet = useMemo(() => new Set(nbk.gross.hubs), [nbk]);

  const yearLabel = (yr: number) => {
    if (partialLast && yr === years[years.length - 1]) {
      return lang === 'en' ? `${yr} (${nq}Q)` : `${yr} (${nq} кв.)`;
    }
    return String(yr);
  };

  // Switch off regions when Outbound is selected (NBK publishes regional breakdown for inbound only)
  const effectiveLens: Lens = direction === 'out' && lens === 'regions' ? 'countries' : lens;

  const grossBlock = nbk.gross[direction];

  // COUNTRIES DATA
  const countriesData = useMemo(() => {
    const cty = grossBlock.cty;
    const yi = cty.years.indexOf(selectedYear);
    if (yi < 0) return { total: 0, rows: [] };
    const total = cty.total[yi] ?? 0;
    const q = search.trim().toLowerCase();

    const rows = cty.rows
      .map(([name, vals]) => {
        const cur = vals[yi] ?? null;
        const prev = yi > 0 ? (vals[yi - 1] ?? null) : null;
        const isHub = hubSet.has(name);
        // 5-year avg up to yi
        let sum = 0;
        let cnt = 0;
        for (let k = Math.max(0, yi - 4); k <= yi; k++) {
          if (vals[k] != null) {
            sum += vals[k]!;
            cnt++;
          }
        }
        return {
          name,
          isHub,
          cur,
          prev,
          delta: cur != null && prev != null ? cur - prev : null,
          avg5: cnt > 0 ? sum / cnt : null,
          share: total > 0 && cur != null ? (cur / total) * 100 : 0,
        };
      })
      .filter((r) => r.cur != null)
      .filter((r) => (!excludeHubs || !r.isHub))
      .filter((r) => !q || r.name.toLowerCase().includes(q))
      .sort((a, b) => (b.cur ?? -1e9) - (a.cur ?? -1e9));

    return { total, rows };
  }, [grossBlock, selectedYear, excludeHubs, search, hubSet]);

  // SECTORS DATA (Parent OKED + expandable subsectors)
  const sectorsData = useMemo(() => {
    const ind = grossBlock.ind;
    const yi = ind.years.indexOf(selectedYear);
    if (yi < 0) return { total: 0, parents: [], byParent: {} as Record<string, Array<{ code: string; name: string; cur: number | null; prev: number | null }>> };
    const total = ind.total[yi] ?? 0;
    const q = search.trim().toLowerCase();

    const byParent: Record<string, Array<{ code: string; name: string; cur: number | null; prev: number | null }>> = {};
    const parents: Array<{
      code: string;
      shortName: string;
      fullName: string;
      cur: number | null;
      prev: number | null;
      delta: number | null;
      share: number;
    }> = [];

    for (const [code, fullName, parent, vals] of ind.rows) {
      const cur = vals[yi] ?? null;
      const prev = yi > 0 ? (vals[yi - 1] ?? null) : null;
      if (!parent) {
        const shortName =
          (lang === 'en' ? SECTOR_SHORT_EN[code] : SECTOR_SHORT_RU[code]) || fullName;
        if (!q || shortName.toLowerCase().includes(q) || fullName.toLowerCase().includes(q) || code.toLowerCase().includes(q)) {
          parents.push({
            code,
            shortName,
            fullName,
            cur,
            prev,
            delta: cur != null && prev != null ? cur - prev : null,
            share: total > 0 && cur != null ? (cur / total) * 100 : 0,
          });
        }
      } else {
        byParent[parent] = byParent[parent] || [];
        byParent[parent].push({ code, name: fullName, cur, prev });
      }
    }

    parents.sort((a, b) => (b.cur ?? -1e9) - (a.cur ?? -1e9));
    return { total, parents, byParent };
  }, [grossBlock, selectedYear, search, lang]);

  // REGIONS DATA (Inbound only)
  const regionsData = useMemo(() => {
    const reg = nbk.gross.in.reg;
    const yi = reg.years.indexOf(selectedYear);
    if (yi < 0) return { total: 0, rows: [] };
    const total = reg.total[yi] ?? 0;
    const q = search.trim().toLowerCase();

    const rows = reg.rows
      .filter(([, , isSub]) => isSub === 0)
      .map(([name, vals]) => {
        const cur = vals[yi] ?? null;
        const prev = yi > 0 ? (vals[yi - 1] ?? null) : null;
        return {
          name,
          cur,
          prev,
          delta: cur != null && prev != null ? cur - prev : null,
          share: total > 0 && cur != null ? (cur / total) * 100 : 0,
        };
      })
      .filter((r) => r.cur != null)
      .filter((r) => !q || r.name.toLowerCase().includes(q))
      .sort((a, b) => (b.cur ?? -1e9) - (a.cur ?? -1e9));

    return { total, rows };
  }, [nbk, selectedYear, search]);

  const fmtM = (v: number | null) => {
    if (v === null || Number.isNaN(v)) return '—';
    const abs = Math.abs(v);
    const sign = v < 0 ? '-' : '';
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
    if (effectiveLens === 'countries') {
      const lines = ['Rank,Country,IsTransitHub,Value_USD_M,Share_Pct,Avg5Yr_USD_M'].concat(
        countriesData.rows.map(
          (r, i) => `${i + 1},"${r.name}",${r.isHub},${r.cur ?? ''},${r.share.toFixed(2)},${r.avg5?.toFixed(1) ?? ''}`,
        ),
      );
      downloadTextFile(`nbk_gross_${direction}_countries_${selectedYear}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
    } else if (effectiveLens === 'sectors') {
      const lines = ['Code,Sector,Value_USD_M,Share_Pct'].concat(
        sectorsData.parents.map((r) => `${r.code},"${r.shortName}",${r.cur ?? ''},${r.share.toFixed(2)}`),
      );
      downloadTextFile(`nbk_gross_${direction}_sectors_${selectedYear}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
    } else {
      const lines = ['Region,Value_USD_M,Share_Pct'].concat(
        regionsData.rows.map((r) => `"${r.name}",${r.cur ?? ''},${r.share.toFixed(2)}`),
      );
      downloadTextFile(`nbk_gross_in_regions_${selectedYear}.csv`, lines.join('\n'), 'text/csv;charset=utf-8');
    }
  };

  const top3RegionShare = useMemo(() => {
    return regionsData.rows.slice(0, 3).reduce((s, r) => s + Math.max(0, r.share), 0);
  }, [regionsData]);

  return (
    <div className="space-y-5">
      {/* Control Header */}
      <div className="term-panel p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--accent-teal)]">
              {lang === 'en'
                ? 'NATIONAL BANK OF KAZAKHSTAN · GROSS FDI GRANULAR BREAKDOWN'
                : 'НАЦИОНАЛЬНЫЙ БАНК РК · ВАЛОВЫЙ ПРИТОК И ОТТОК ПИИ'}
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)] mt-1">
              {lang === 'en'
                ? 'Investor Nations (128), OKED Sectors (56) & Regions (21)'
                : 'Страны-инвесторы (128), отрасли ОКЭД (56) и регионы РК (21)'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Inbound / Outbound toggle */}
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-panel-alt)] text-xs">
              <button
                onClick={() => setDirection('in')}
                className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                  direction === 'in'
                    ? 'bg-[var(--accent-teal)] text-white'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {lang === 'en' ? 'Into Kazakhstan' : 'В Казахстан'}
              </button>
              <button
                onClick={() => setDirection('out')}
                className={`px-3 py-1.5 rounded-md font-semibold cursor-pointer ${
                  direction === 'out'
                    ? 'bg-[var(--gold)] text-[#003318]'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {lang === 'en' ? 'From Kazakhstan' : 'Из Казахстана'}
              </button>
            </div>

            {/* Year Selector */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="term-input px-3 py-1.5 font-mono text-xs font-semibold"
            >
              {years.slice().reverse().map((y) => (
                <option key={y} value={y}>
                  {yearLabel(y)}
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

        {/* Lens Tabs + Search + Transit Hub Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-3 border-t term-divider">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'countries' as const, icon: <Globe2 className="w-3.5 h-3.5" />, label: lang === 'en' ? 'Investor Countries' : 'Страны-инвесторы' },
              { id: 'sectors' as const, icon: <Building2 className="w-3.5 h-3.5" />, label: lang === 'en' ? 'OKED Sectors' : 'Отрасли ОКЭД' },
              ...(direction === 'in'
                ? [{ id: 'regions' as const, icon: <MapPin className="w-3.5 h-3.5" />, label: lang === 'en' ? 'KZ Regions' : 'Регионы РК' }]
                : []),
            ].map((item) => {
              const active = effectiveLens === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setLens(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                    active
                      ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)] border-[var(--accent-teal)]'
                      : 'bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {effectiveLens === 'countries' && (
              <button
                onClick={() => setExcludeHubs((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                  excludeHubs
                    ? 'bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] border-[var(--accent-gold)]'
                    : 'bg-[var(--bg-panel-alt)] text-[var(--text-muted)] border-[var(--border-subtle)]'
                }`}
                title={
                  lang === 'en'
                    ? 'Hide 13 offshore/transit financial hubs (Netherlands, Luxembourg, BVI, Cyprus, etc.)'
                    : 'Скрыть 13 транзитных финцентров (Нидерланды, Люксембург, БВО, Кипр и др.)'
                }
              >
                <Filter className="w-3.5 h-3.5" />
                {excludeHubs
                  ? lang === 'en'
                    ? 'Transit Hubs Hidden (13)'
                    : 'Транзитные хабы скрыты (13)'
                  : lang === 'en'
                    ? 'Exclude Transit Hubs'
                    : 'Исключить транзит-хабы'}
              </button>
            )}

            <div className="relative w-56">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === 'en' ? 'Search...' : 'Поиск...'}
                className="term-input w-full pl-8 pr-3 py-1.5 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* LENS 1: COUNTRIES */}
      {effectiveLens === 'countries' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-5 term-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'en'
                  ? `Top 12 ${direction === 'in' ? 'Origin' : 'Destination'} Countries (${yearLabel(selectedYear)})`
                  : `Топ-12 стран (${yearLabel(selectedYear)})`}
              </h2>
              <span className="font-mono text-xs text-[var(--accent-teal)]">
                {lang === 'en' ? 'Total: ' : 'Всего: '}
                {fmtM(countriesData.total)}
              </span>
            </div>
            <div className="h-[390px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={countriesData.rows.slice(0, 12).map((r) => ({
                    name: r.name,
                    valM: Number((r.cur ?? 0).toFixed(1)),
                    isHub: r.isHub,
                  }))}
                  layout="vertical"
                  margin={{ top: 4, right: 18, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `$${v}M`} />
                  <YAxis type="category" dataKey="name" width={118} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [fmtM(Number(v))]} />
                  <Bar dataKey="valM" radius={[0, 4, 4, 0]} barSize={18}>
                    {countriesData.rows.slice(0, 12).map((entry) => (
                      <Cell key={entry.name} fill={entry.isHub ? '#cca25e' : '#00803d'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-4 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#00803d]" />
                {lang === 'en' ? 'Direct Strategic Economy' : 'Прямой инвестор'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#cca25e]" />
                {lang === 'en' ? 'Transit Financial Hub' : 'Транзитный финцентр'}
              </span>
            </div>
          </div>

          <div className="xl:col-span-7 term-panel p-5 overflow-hidden">
            <div className="overflow-x-auto max-h-[450px]">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="sticky top-0 bg-[var(--bg-panel)] border-b term-divider text-[var(--text-muted)] font-mono text-[11px]">
                  <tr>
                    <th className="py-2 pr-2">#</th>
                    <th className="py-2 pr-3">{lang === 'en' ? 'Country' : 'Страна'}</th>
                    <th className="py-2 px-2 text-right">{yearLabel(selectedYear)}</th>
                    <th className="py-2 px-2 text-right">Δ YoY</th>
                    <th className="py-2 px-2 text-right">{lang === 'en' ? '5-Yr Avg' : 'Ср. 5 лет'}</th>
                    <th className="py-2 pl-2 text-right">{lang === 'en' ? 'Share' : 'Доля'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y term-divider">
                  {countriesData.rows.slice(0, 40).map((r, idx) => (
                    <tr key={r.name} className="hover:bg-[var(--bg-hover)] transition">
                      <td className="py-2 pr-2 font-mono text-[var(--text-muted)]">{idx + 1}</td>
                      <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">
                        {r.name}
                        {r.isHub && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-mono bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                            {lang === 'en' ? 'transit' : 'транзит'}
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-2 text-right font-mono font-semibold text-[var(--text-primary)]">
                        {fmtM(r.cur)}
                      </td>
                      <td
                        className={`py-2 px-2 text-right font-mono ${
                          (r.delta ?? 0) >= 0 ? 'text-[var(--accent-teal)]' : 'text-[var(--accent-rose)]'
                        }`}
                      >
                        {r.delta !== null ? `${r.delta >= 0 ? '+' : ''}${fmtM(r.delta)}` : '—'}
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-[var(--text-muted)]">
                        {fmtM(r.avg5)}
                      </td>
                      <td className="py-2 pl-2 text-right font-mono text-[var(--text-secondary)]">
                        {r.share.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LENS 2: OKED SECTORS */}
      {effectiveLens === 'sectors' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-5 term-panel p-5 space-y-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              {lang === 'en'
                ? `Top OKED Sectors (${yearLabel(selectedYear)})`
                : `Крупнейшие отрасли ОКЭД (${yearLabel(selectedYear)})`}
            </h2>
            <div className="h-[380px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sectorsData.parents.slice(0, 10).map((s) => ({
                    name: s.shortName,
                    valM: Number((s.cur ?? 0).toFixed(1)),
                    code: s.code,
                  }))}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `$${v}M`} />
                  <YAxis type="category" dataKey="name" width={142} tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [fmtM(Number(v))]} />
                  <Bar dataKey="valM" radius={[0, 4, 4, 0]} barSize={20}>
                    {sectorsData.parents.slice(0, 10).map((s) => (
                      <Cell
                        key={s.code}
                        fill={s.code === 'C' || s.code === 'A' ? '#00803d' : s.code === 'B' ? '#cca25e' : '#003318'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {lang === 'en'
                ? 'Teal = Baiterek non-resource priorities (Manufacturing C & Agro A); Gold = Extractive Mining (B).'
                : 'Бирюзовый = приоритеты Байтерека (Обработка C, АПК A); Золотой = Горнодобыча (B).'}
            </div>
          </div>

          <div className="xl:col-span-7 term-panel p-5 overflow-hidden">
            <div className="text-xs text-[var(--text-muted)] mb-2">
              {lang === 'en'
                ? 'Click any sector with a chevron to expand sub-industries (NBK OKED hierarchy).'
                : 'Нажмите на отрасль со стрелкой, чтобы раскрыть подотрасли (классификация ОКЭД НБРК).'}
            </div>
            <div className="overflow-x-auto max-h-[430px]">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="sticky top-0 bg-[var(--bg-panel)] border-b term-divider text-[var(--text-muted)] font-mono text-[11px]">
                  <tr>
                    <th className="py-2 pr-3">{lang === 'en' ? 'OKED Sector' : 'Отрасль ОКЭД'}</th>
                    <th className="py-2 px-2 text-right">{yearLabel(selectedYear)}</th>
                    <th className="py-2 px-2 text-right">Δ YoY</th>
                    <th className="py-2 pl-2 text-right">{lang === 'en' ? 'Share' : 'Доля'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y term-divider">
                  {sectorsData.parents.map((sec) => {
                    const children = sectorsData.byParent[sec.code] ?? [];
                    const isOpen = !!expandedSectors[sec.code];
                    return (
                      <React.Fragment key={sec.code}>
                        <tr
                          onClick={() =>
                            children.length > 0 &&
                            setExpandedSectors((prev) => ({ ...prev, [sec.code]: !prev[sec.code] }))
                          }
                          className={`hover:bg-[var(--bg-hover)] transition ${children.length > 0 ? 'cursor-pointer' : ''}`}
                        >
                          <td className="py-2.5 pr-3 font-semibold text-[var(--text-primary)]">
                            <span className="inline-flex items-center gap-1.5">
                              {children.length > 0 ? (
                                isOpen ? (
                                  <ChevronDown className="w-3.5 h-3.5 text-[var(--accent-teal)]" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                                )
                              ) : (
                                <span className="w-3.5 inline-block" />
                              )}
                              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-panel-alt)] text-[var(--accent-gold)]">
                                {sec.code}
                              </span>
                              <span>{sec.shortName}</span>
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-right font-mono font-bold text-[var(--text-primary)]">
                            {fmtM(sec.cur)}
                          </td>
                          <td
                            className={`py-2.5 px-2 text-right font-mono ${
                              (sec.delta ?? 0) >= 0 ? 'text-[var(--accent-teal)]' : 'text-[var(--accent-rose)]'
                            }`}
                          >
                            {sec.delta !== null ? `${sec.delta >= 0 ? '+' : ''}${fmtM(sec.delta)}` : '—'}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-mono text-[var(--text-secondary)]">
                            {sec.share.toFixed(1)}%
                          </td>
                        </tr>
                        {isOpen &&
                          children.map((sub) => (
                            <tr key={sub.code} className="bg-[var(--bg-panel-alt)]/70">
                              <td className="py-2 pr-3 pl-9 text-[11px] text-[var(--text-secondary)]">
                                <span className="font-mono text-[10px] text-[var(--text-muted)] mr-1.5">{sub.code}</span>
                                {sub.name}
                              </td>
                              <td className="py-2 px-2 text-right font-mono text-[11px] text-[var(--text-secondary)]">
                                {fmtM(sub.cur)}
                              </td>
                              <td className="py-2 px-2 text-right font-mono text-[11px] text-[var(--text-muted)]">
                                {sub.cur != null && sub.prev != null
                                  ? `${sub.cur - sub.prev >= 0 ? '+' : ''}${fmtM(sub.cur - sub.prev)}`
                                  : '—'}
                              </td>
                              <td className="py-2 pl-2 text-right font-mono text-[11px] text-[var(--text-muted)]">—</td>
                            </tr>
                          ))}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* LENS 3: KAZAKHSTAN REGIONS */}
      {effectiveLens === 'regions' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-6 term-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'en'
                  ? `Gross FDI by Kazakhstan Region (${yearLabel(selectedYear)})`
                  : `Валовый приток ПИИ по регионам РК (${yearLabel(selectedYear)})`}
              </h2>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
                Top-3 = {top3RegionShare.toFixed(1)}%
              </span>
            </div>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={regionsData.rows.slice(0, 14).map((r) => ({
                    name: r.name.replace(' область', ' обл.'),
                    valM: Number((r.cur ?? 0).toFixed(1)),
                  }))}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 12, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `$${v}M`} />
                  <YAxis type="category" dataKey="name" width={135} tick={{ fontSize: 10.5, fill: 'var(--text-secondary)' }} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [fmtM(Number(v))]} />
                  <Bar dataKey="valM" fill="#003318" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-6 term-panel p-5 overflow-hidden">
            <div className="overflow-x-auto max-h-[440px]">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="sticky top-0 bg-[var(--bg-panel)] border-b term-divider text-[var(--text-muted)] font-mono text-[11px]">
                  <tr>
                    <th className="py-2 pr-2">#</th>
                    <th className="py-2 pr-3">{lang === 'en' ? 'Region / City' : 'Область / Город'}</th>
                    <th className="py-2 px-2 text-right">{yearLabel(selectedYear)}</th>
                    <th className="py-2 px-2 text-right">Δ YoY</th>
                    <th className="py-2 pl-2 text-right">{lang === 'en' ? 'Share' : 'Доля'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y term-divider">
                  {regionsData.rows.map((r, idx) => (
                    <tr key={r.name} className="hover:bg-[var(--bg-hover)] transition">
                      <td className="py-2 pr-2 font-mono text-[var(--text-muted)]">{idx + 1}</td>
                      <td className="py-2 pr-3 font-medium text-[var(--text-primary)]">{r.name}</td>
                      <td className="py-2 px-2 text-right font-mono font-semibold text-[var(--text-primary)]">
                        {fmtM(r.cur)}
                      </td>
                      <td
                        className={`py-2 px-2 text-right font-mono ${
                          (r.delta ?? 0) >= 0 ? 'text-[var(--accent-teal)]' : 'text-[var(--accent-rose)]'
                        }`}
                      >
                        {r.delta !== null ? `${r.delta >= 0 ? '+' : ''}${fmtM(r.delta)}` : '—'}
                      </td>
                      <td className="py-2 pl-2 text-right font-mono text-[var(--text-secondary)]">
                        {r.share.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
