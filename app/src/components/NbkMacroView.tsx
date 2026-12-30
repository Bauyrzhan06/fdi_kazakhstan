import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeftRight,
  Download,
  Info,
  Layers,
  PiggyBank,
} from 'lucide-react';
import type { Lang, NbkDataset } from '../types';
import { downloadTextFile } from '../utils/analytics';

interface NbkMacroViewProps {
  lang: Lang;
  nbk: NbkDataset;
}

type SubView = 'stock' | 'flows' | 'income';

export const NbkMacroView: React.FC<NbkMacroViewProps> = ({ lang, nbk }) => {
  const [subView, setSubView] = useState<SubView>('stock');
  const [flowFreq, setFlowFreq] = useState<'annual' | 'quarterly'>('annual');

  const latestPosIdx = nbk.pos.dates.length - 1;
  const latestDate = nbk.pos.dates[latestPosIdx];
  const latestInStockB = (nbk.pos.in[latestPosIdx] ?? 0) / 1000;
  const latestInEqB = (nbk.pos.in_eq[latestPosIdx] ?? 0) / 1000;
  const latestInDebtB = (nbk.pos.in_debt[latestPosIdx] ?? 0) / 1000;
  const latestOutStockB = (nbk.pos.out[latestPosIdx] ?? 0) / 1000;

  const lastFlowIdx = nbk.flows.years.length - 1;
  const lastFlowYear = nbk.flows.years[lastFlowIdx];
  const lastGrossInB = (nbk.flows.y.gross_in[lastFlowIdx] ?? 0) / 1000;
  const lastNetInB = (nbk.flows.y.in[lastFlowIdx] ?? 0) / 1000;
  const lastIncomeInB = (nbk.income.y.in[lastFlowIdx] ?? 0) / 1000;
  const lastDividendsB = (nbk.income.y.in_div[lastFlowIdx] ?? 0) / 1000;
  const lastReinvB = (nbk.income.y.in_reinv[lastFlowIdx] ?? 0) / 1000;

  // Stock quarterly data (last 48 quarters or full 2005-2026)
  const stockChartData = useMemo(() => {
    return nbk.pos.dates.map((dt, i) => ({
      date: dt.slice(0, 7),
      inEqB: Number(((nbk.pos.in_eq[i] ?? 0) / 1000).toFixed(2)),
      inDebtB: Number(((nbk.pos.in_debt[i] ?? 0) / 1000).toFixed(2)),
      inTotalB: Number(((nbk.pos.in[i] ?? 0) / 1000).toFixed(2)),
      outTotalB: Number(((nbk.pos.out[i] ?? 0) / 1000).toFixed(2)),
    }));
  }, [nbk]);

  // Flows annual or quarterly (last 28 quarters if quarterly)
  const flowChartData = useMemo(() => {
    if (flowFreq === 'annual') {
      return nbk.flows.years.map((yr, i) => ({
        period: String(yr),
        grossInB: Number(((nbk.flows.y.gross_in[i] ?? 0) / 1000).toFixed(2)),
        grossOutB: Number(((nbk.flows.y.gross_out[i] ?? 0) / 1000).toFixed(2)),
        netInB: Number(((nbk.flows.y.in[i] ?? 0) / 1000).toFixed(2)),
        eqB: Number(((nbk.flows.y.in_eq[i] ?? 0) / 1000).toFixed(2)),
        reinvB: Number(((nbk.flows.y.in_reinv[i] ?? 0) / 1000).toFixed(2)),
        debtB: Number(((nbk.flows.y.in_debt[i] ?? 0) / 1000).toFixed(2)),
      }));
    }
    const start = Math.max(0, nbk.flows.quarters.length - 28);
    return nbk.flows.quarters.slice(start).map((q, idx) => {
      const i = start + idx;
      return {
        period: q,
        grossInB: Number(((nbk.flows.q.gross_in[i] ?? 0) / 1000).toFixed(2)),
        grossOutB: Number(((nbk.flows.q.gross_out[i] ?? 0) / 1000).toFixed(2)),
        netInB: Number(((nbk.flows.q.in[i] ?? 0) / 1000).toFixed(2)),
        eqB: Number(((nbk.flows.q.in_eq[i] ?? 0) / 1000).toFixed(2)),
        reinvB: Number(((nbk.flows.q.in_reinv[i] ?? 0) / 1000).toFixed(2)),
        debtB: Number(((nbk.flows.q.in_debt[i] ?? 0) / 1000).toFixed(2)),
      };
    });
  }, [nbk, flowFreq]);

  // Investor Income breakdown (2010–2025)
  const incomeChartData = useMemo(() => {
    return nbk.income.years
      .map((yr, i) => ({
        year: String(yr),
        dividendsB: Number(((nbk.income.y.in_div[i] ?? 0) / 1000).toFixed(2)),
        reinvestedB: Number(((nbk.income.y.in_reinv[i] ?? 0) / 1000).toFixed(2)),
        interestB: Number(((nbk.income.y.in_int[i] ?? 0) / 1000).toFixed(2)),
        totalB: Number(((nbk.income.y.in[i] ?? 0) / 1000).toFixed(2)),
      }))
      .filter((r) => Number(r.year) >= 2010);
  }, [nbk]);

  const exportCsv = () => {
    if (subView === 'stock') {
      const rows = ['Date,InwardTotal_B,Equity_B,Debt_B,OutwardTotal_B']
        .concat(stockChartData.map((r) => `${r.date},${r.inTotalB},${r.inEqB},${r.inDebtB},${r.outTotalB}`));
      downloadTextFile('nbk_kz_fdi_stock.csv', rows.join('\n'), 'text/csv;charset=utf-8');
    } else if (subView === 'flows') {
      const rows = ['Period,GrossIn_B,GrossOut_B,NetIn_B,Equity_B,Reinvested_B,Debt_B']
        .concat(flowChartData.map((r) => `${r.period},${r.grossInB},${r.grossOutB},${r.netInB},${r.eqB},${r.reinvB},${r.debtB}`));
      downloadTextFile(`nbk_kz_fdi_flows_${flowFreq}.csv`, rows.join('\n'), 'text/csv;charset=utf-8');
    } else {
      const rows = ['Year,TotalIncome_B,Dividends_B,Reinvested_B,Interest_B']
        .concat(incomeChartData.map((r) => `${r.year},${r.totalB},${r.dividendsB},${r.reinvestedB},${r.interestB}`));
      downloadTextFile('nbk_kz_fdi_income.csv', rows.join('\n'), 'text/csv;charset=utf-8');
    }
  };

  const tooltipStyle = {
    backgroundColor: 'var(--tooltip-bg)',
    border: '1px solid var(--tooltip-border)',
    borderRadius: '10px',
    fontSize: '12px',
    color: 'var(--text-primary)',
  };

  return (
    <div className="space-y-5">
      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <div className="term-panel p-4">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            <span>{lang === 'en' ? 'Accumulated FDI Stock' : 'Накопленные ПИИ (Позиция)'}</span>
            <span className="text-[var(--accent-teal)]">{latestDate}</span>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-[var(--text-primary)]">
            ${latestInStockB.toFixed(1)}B
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)]">
            {lang === 'en'
              ? `Equity $${latestInEqB.toFixed(1)}B · Debt $${latestInDebtB.toFixed(1)}B`
              : `Капитал $${latestInEqB.toFixed(1)}B · Займы $${latestInDebtB.toFixed(1)}B`}
          </div>
        </div>

        <div className="term-panel p-4">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            <span>{lang === 'en' ? `Gross Inflows (${lastFlowYear})` : `Валовый приток (${lastFlowYear})`}</span>
            <span className="text-[var(--accent-gold)]">NBK</span>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-[var(--accent-teal)]">
            ${lastGrossInB.toFixed(2)}B
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)]">
            {lang === 'en'
              ? `Net inflow: ${lastNetInB >= 0 ? '+' : ''}$${lastNetInB.toFixed(2)}B (after repayments)`
              : `Чистый приток: ${lastNetInB >= 0 ? '+' : ''}$${lastNetInB.toFixed(2)}B (с учётом погаш.)`}
          </div>
        </div>

        <div className="term-panel p-4">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            <span>{lang === 'en' ? `Investor Income (${lastFlowYear})` : `Доходы инвесторов (${lastFlowYear})`}</span>
            <span className="text-[var(--accent-cyan)]">NBK</span>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-[var(--accent-gold)]">
            ${lastIncomeInB.toFixed(2)}B
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)]">
            {lang === 'en'
              ? `Dividends $${lastDividendsB.toFixed(1)}B · Reinv $${lastReinvB.toFixed(1)}B`
              : `Дивиденды $${lastDividendsB.toFixed(1)}B · Реинв. $${lastReinvB.toFixed(1)}B`}
          </div>
        </div>

        <div className="term-panel p-4">
          <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)]">
            <span>{lang === 'en' ? 'KZ Outward FDI Stock' : 'ПИИ Казахстана за рубеж'}</span>
            <span>{latestDate}</span>
          </div>
          <div className="mt-2 text-2xl font-bold font-mono text-[var(--text-primary)]">
            ${latestOutStockB.toFixed(1)}B
          </div>
          <div className="mt-1 text-xs text-[var(--text-muted)]">
            {lang === 'en'
              ? `NBK Source · Next release: ${nbk.meta.next}`
              : `Источник: НБРК · След. релиз: ${nbk.meta.next}`}
          </div>
        </div>
      </div>

      {/* Sub-view Switcher Bar */}
      <div className="term-panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            {
              id: 'stock' as const,
              icon: <Layers className="w-4 h-4" />,
              label: lang === 'en' ? '1. Accumulated Stock (2005–2026)' : '1. Накопленные ПИИ (2005–2026)',
            },
            {
              id: 'flows' as const,
              icon: <ArrowLeftRight className="w-4 h-4" />,
              label: lang === 'en' ? '2. Gross vs. Net Flows & Instruments' : '2. Потоки: Валовые vs Чистые',
            },
            {
              id: 'income' as const,
              icon: <PiggyBank className="w-4 h-4" />,
              label: lang === 'en' ? '3. Investor Income & Reinvestment' : '3. Доходы и реинвестиции',
            },
          ].map((tab) => {
            const active = subView === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubView(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-teal)] text-white border-transparent'
                    : 'bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--accent-teal)]'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {subView === 'flows' && (
            <div className="inline-flex rounded-lg border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-panel-alt)] text-xs">
              <button
                onClick={() => setFlowFreq('annual')}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  flowFreq === 'annual'
                    ? 'bg-[var(--accent-teal)] text-white'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {lang === 'en' ? 'Annual' : 'По годам'}
              </button>
              <button
                onClick={() => setFlowFreq('quarterly')}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  flowFreq === 'quarterly'
                    ? 'bg-[var(--accent-teal)] text-white'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {lang === 'en' ? 'Quarterly' : 'По кварталам'}
              </button>
            </div>
          )}
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-alt)] hover:border-[var(--accent-teal)] text-xs font-semibold text-[var(--text-secondary)] cursor-pointer transition"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </button>
        </div>
      </div>

      {/* VIEW 1: ACCUMULATED STOCK */}
      {subView === 'stock' && (
        <div className="term-panel p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {lang === 'en'
                  ? 'Kazakhstan FDI Position: Equity vs. Intercompany Debt (2005–2026 Quarterly, $B)'
                  : 'Накопленные ПИИ в Казахстане: Капитал и долговые инструменты (2005–2026, $ млрд)'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'en'
                  ? 'Official National Bank of Kazakhstan directional-principle position across 86 quarters.'
                  : 'Официальная позиция по направлению вложения Национального банка РК за 86 кварталов.'}
              </p>
            </div>
            <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-[var(--accent-gold-soft)] text-[var(--accent-gold)]">
              {lang === 'en'
                ? `Debt Share: ${((latestInDebtB / (latestInStockB || 1)) * 100).toFixed(1)}%`
                : `Доля займов: ${((latestInDebtB / (latestInStockB || 1)) * 100).toFixed(1)}%`}
            </span>
          </div>

          <div className="h-[370px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stockChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} minTickGap={34} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `$${v}B`} />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toFixed(2)}B`]} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="inDebtB"
                  stackId="1"
                  name={lang === 'en' ? 'Intercompany Debt Instruments ($B)' : 'Долговые инструменты ($ млрд)'}
                  stroke="#cca25e"
                  fill="#cca25e"
                  fillOpacity={0.28}
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="inEqB"
                  stackId="1"
                  name={lang === 'en' ? 'Equity Capital ($B)' : 'Участие в капитале ($ млрд)'}
                  stroke="#00803d"
                  fill="#00803d"
                  fillOpacity={0.35}
                  strokeWidth={2}
                />
                <Line
                  type="monotone"
                  dataKey="outTotalB"
                  name={lang === 'en' ? 'KZ Outward Stock ($B)' : 'Инвестиции РК за рубеж ($ млрд)'}
                  stroke="#003318"
                  strokeWidth={2}
                  dot={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="term-panel-alt p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[var(--text-primary)]">
                {lang === 'en' ? 'Structural Debt-vs-Equity Insight: ' : 'Структурный вывод (Долг vs Капитал): '}
              </strong>
              {lang === 'en'
                ? `Intercompany debt accounts for $${latestInDebtB.toFixed(1)}B (${((latestInDebtB / (latestInStockB || 1)) * 100).toFixed(1)}%) of Kazakhstan's $${latestInStockB.toFixed(1)}B FDI stock—primarily oil & gas consortium loans. When these parent loans amortize, headline net FDI turns negative even when gross inflows exceed $20B/yr.`
                : `Внутрикорпоративные займы составляют $${latestInDebtB.toFixed(1)} млрд (${((latestInDebtB / (latestInStockB || 1)) * 100).toFixed(1)}%) от накопленных ПИИ ($${latestInStockB.toFixed(1)} млрд). Погашение этих займов сырьевыми консорциумами делает чистый приток отрицательным даже при валовом притоке выше $20 млрд/год.`}
            </span>
          </div>
        </div>
      )}

      {/* VIEW 2: FLOWS (GROSS VS NET + INSTRUMENTS) */}
      {subView === 'flows' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="term-panel p-5 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'en'
                  ? 'Gross Inflows vs. Net Inflows Reconciliation ($B)'
                  : 'Сверка: Валовый приток vs Чистый приток ПИИ ($ млрд)'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'en'
                  ? 'Gross inflows measure new foreign capital arriving; net inflows deduct debt repayments & withdrawals.'
                  : 'Валовый приток отражает новые поступления; чистый приток вычитает погашение займов и изъятия.'}
              </p>
            </div>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={flowChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} minTickGap={16} />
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
                    dataKey="grossOutB"
                    name={lang === 'en' ? 'Gross Outflows ($B)' : 'Валовый отток ($ млрд)'}
                    fill="#64748B"
                    radius={[3, 3, 0, 0]}
                  />
                  <Line
                    type="monotone"
                    dataKey="netInB"
                    name={lang === 'en' ? 'Net Inflows ($B)' : 'Чистый приток ($ млрд)'}
                    stroke="#cca25e"
                    strokeWidth={2.6}
                    dot={{ r: 2.5 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="term-panel p-5 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'en'
                  ? 'Net Inflow Decomposition by Instrument ($B)'
                  : 'Структура чистого притока по инструментам ($ млрд)'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'en'
                  ? 'Equity Capital + Reinvested Earnings + Intercompany Debt Flows (NBK)'
                  : 'Участие в капитале + Реинвестирование доходов + Долговые инструменты (НБРК)'}
              </p>
            </div>
            <div className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={flowChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} minTickGap={16} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `$${v}B`} />
                  <ReferenceLine y={0} stroke="var(--border-strong)" />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toFixed(2)}B`]} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar
                    dataKey="eqB"
                    stackId="a"
                    name={lang === 'en' ? 'Equity ($B)' : 'Капитал ($ млрд)'}
                    fill="#00803d"
                  />
                  <Bar
                    dataKey="reinvB"
                    stackId="a"
                    name={lang === 'en' ? 'Reinvested Earnings ($B)' : 'Реинвестиции ($ млрд)'}
                    fill="#003318"
                  />
                  <Bar
                    dataKey="debtB"
                    stackId="a"
                    name={lang === 'en' ? 'Intercompany Debt ($B)' : 'Долговые инстр. ($ млрд)'}
                    fill="#c0392b"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: INVESTOR INCOME & REPATRIATION */}
      {subView === 'income' && (
        <div className="term-panel p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                {lang === 'en'
                  ? 'Foreign Investor Income in Kazakhstan: Dividends vs. Reinvestment vs. Interest ($B)'
                  : 'Доходы иностранных инвесторов в РК: Дивиденды, реинвестиции и проценты ($ млрд)'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {lang === 'en'
                  ? 'Tracks profit repatriation pressure vs. retained earnings—a critical retention KPI for Baiterek co-investment policy.'
                  : 'Отражает баланс между выводом дивидендов и реинвестированием прибыли в экономику Казахстана.'}
              </p>
            </div>
          </div>

          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={incomeChartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `$${v}B`} />
                <ReferenceLine y={0} stroke="var(--border-strong)" />
                <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`$${Number(v).toFixed(2)}B`]} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="dividendsB"
                  stackId="inc"
                  name={lang === 'en' ? 'Dividends Paid ($B)' : 'Выплаченные дивиденды ($ млрд)'}
                  fill="#c0392b"
                />
                <Bar
                  dataKey="interestB"
                  stackId="inc"
                  name={lang === 'en' ? 'Debt Interest ($B)' : 'Проценты по займам ($ млрд)'}
                  fill="#cca25e"
                />
                <Bar
                  dataKey="reinvestedB"
                  stackId="inc"
                  name={lang === 'en' ? 'Reinvested Earnings ($B)' : 'Реинвестированная прибыль ($ млрд)'}
                  fill="#00803d"
                />
                <Line
                  type="monotone"
                  dataKey="totalB"
                  name={lang === 'en' ? 'Total Investor Income ($B)' : 'Всего доходов ($ млрд)'}
                  stroke="#003318"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="term-panel-alt p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[var(--accent-teal)] shrink-0 mt-0.5" />
            <span>
              <strong className="text-[var(--text-primary)]">
                {lang === 'en' ? 'Baiterek Retention Opportunity: ' : 'Возможность для НУХ «Байтерек»: '}
              </strong>
              {lang === 'en'
                ? `In ${lastFlowYear}, foreign investors generated $${lastIncomeInB.toFixed(1)}B in Kazakhstan, repatriating $${lastDividendsB.toFixed(1)}B as dividends. Offering QIC equity co-investment and DBK industrial co-lending for downstream expansion projects converts repatriated dividends into domestic industrial capex.`
                : `В ${lastFlowYear} году иностранные инвесторы заработали $${lastIncomeInB.toFixed(1)} млрд, выведя $${lastDividendsB.toFixed(1)} млрд в виде дивидендов. Инструменты соинвестирования QIC и льготного кредитования БРК позволяют направлять часть этой прибыли в проекты глубокой переработки внутри РК.`}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
