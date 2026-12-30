import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import type { Lang, WdiSnapshot } from '../types';
import { COUNTRIES, COUNTRY_MAP } from '../data/catalog';
import {
  computeOlsRegression,
  detectOutliers,
  formatIndicatorValue,
  getLatestValue,
} from '../utils/analytics';

interface AnalyticsLabProps {
  lang: Lang;
  snapshot: WdiSnapshot;
}

type LabMode = 'ols' | 'stability' | 'outliers' | 'agro-miga';

export const AnalyticsLab: React.FC<AnalyticsLabProps> = ({ lang, snapshot }) => {
  const [mode, setMode] = useState<LabMode>('ols');
  const [olsCountry, setOlsCountry] = useState<string>('KAZ');
  const [outlierCountry, setOutlierCountry] = useState<string>('KAZ');
  const [zThreshold, setZThreshold] = useState<number>(1.35);

  const olsData = useMemo(() => {
    const fdiSeries = snapshot.data['BX.KLT.DINV.WD.GD.ZS']?.[olsCountry] ?? {};
    const gdpSeries = snapshot.data['NY.GDP.MKTP.KD.ZG']?.[olsCountry] ?? {};
    const pts: Array<{ x: number; y: number; label: string }> = [];
    for (let y = 2000; y <= 2025; y++) {
      const yr = String(y);
      if (fdiSeries[yr] !== undefined && gdpSeries[yr] !== undefined) {
        pts.push({ x: fdiSeries[yr], y: gdpSeries[yr], label: yr });
      }
    }
    return computeOlsRegression(pts);
  }, [snapshot, olsCountry]);

  const olsLineEndpoints = useMemo(() => {
    if (!olsData || olsData.points.length < 2) return [];
    const xs = olsData.points.map((p) => p.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    return [
      { x: Number(minX.toFixed(2)), y: Number((olsData.intercept + olsData.slope * minX).toFixed(2)) },
      { x: Number(maxX.toFixed(2)), y: Number((olsData.intercept + olsData.slope * maxX).toFixed(2)) },
    ];
  }, [olsData]);

  const stabilityModel = useMemo(() => {
    const pts: Array<{ x: number; y: number; label: string; highlight?: boolean }> = [];
    for (const c of COUNTRIES.filter((item) => item.iso3 !== 'WLD')) {
      const pvLatest = getLatestValue(snapshot, 'GOV_WGI_PV.EST', c.iso3);
      const fdiSeries = snapshot.data['BX.KLT.DINV.WD.GD.ZS']?.[c.iso3] ?? {};
      const recentYears = Object.keys(fdiSeries)
        .sort((a, b) => Number(b) - Number(a))
        .slice(0, 5);
      if (pvLatest && recentYears.length > 0) {
        const avgFdi = recentYears.reduce((s, y) => s + fdiSeries[y], 0) / recentYears.length;
        pts.push({
          x: Number(pvLatest.value.toFixed(2)),
          y: Number(avgFdi.toFixed(2)),
          label: c.name[lang],
          highlight: c.iso3 === 'KAZ',
        });
      }
    }
    return computeOlsRegression(pts);
  }, [snapshot, lang]);

  const outliers = useMemo(
    () => detectOutliers(snapshot, outlierCountry, zThreshold),
    [snapshot, outlierCountry, zThreshold],
  );

  const sectoralBenchmarks = useMemo(() => {
    return ['KAZ', 'UZB', 'AZE', 'TUR', 'POL', 'MYS', 'CHL'].map((iso) => {
      const agr = getLatestValue(snapshot, 'NV.AGR.TOTL.ZS', iso);
      const manf = getLatestValue(snapshot, 'NV.IND.MANF.ZS', iso);
      return {
        iso,
        name: COUNTRY_MAP[iso]?.name[lang] ?? iso,
        agroPctGdp: agr ? Number(agr.value.toFixed(1)) : 0,
        manfPctGdp: manf ? Number(manf.value.toFixed(1)) : 0,
      };
    });
  }, [snapshot, lang]);

  const tooltipStyle = {
    backgroundColor: 'var(--tooltip-bg)',
    border: '1px solid var(--tooltip-border)',
    borderRadius: '10px',
    fontSize: '12px',
    color: 'var(--text-primary)',
  };

  const tabs: Array<{ id: LabMode; icon: React.ReactNode; title: string; repoRef: string }> = [
    { id: 'ols', icon: <TrendingUp className="w-4 h-4" />, title: lang === 'en' ? 'FDI → GDP OLS' : 'OLS: ПИИ → ВВП', repoRef: 'nigeria-fdi-economic-growth' },
    { id: 'stability', icon: <ShieldCheck className="w-4 h-4" />, title: lang === 'en' ? 'Political Stability' : 'Полит. стабильность', repoRef: 'fdi-political-stability-analysis' },
    { id: 'outliers', icon: <AlertTriangle className="w-4 h-4" />, title: lang === 'en' ? 'Outlier Detector' : 'Детектор шоков', repoRef: 'Socio-economic-analysis' },
    { id: 'agro-miga', icon: <Sprout className="w-4 h-4" />, title: lang === 'en' ? 'Agro (FAO) & MIGA' : 'АПК (FAO) и MIGA', repoRef: 'FAO-FDI + MIGA' },
  ];

  return (
    <div className="space-y-5">
      <div className="term-panel p-5 space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent-teal)] uppercase tracking-wider">
            <Activity className="w-3.5 h-3.5" />
            {lang === 'en' ? 'ECONOMETRIC & ML WORKBENCH (PDF SECTION 3)' : 'ЛАБОРАТОРИЯ ЭКОНОМЕТРИКИ И ML (РАЗДЕЛ 3 PDF)'}
          </div>
          <h1 className="text-xl font-bold text-[var(--text-primary)] mt-1">
            {lang === 'en'
              ? 'Live World Bank FDI Regression, Governance & Anomaly Models'
              : 'Регрессионные модели, индекс стабильности WGI и детектор шоков ПИИ'}
          </h1>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {tabs.map((t) => {
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setMode(t.id)}
                className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-teal-soft)] text-[var(--text-primary)] border-[var(--accent-teal)]'
                    : 'bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold text-xs">
                  <span className={active ? 'text-[var(--accent-teal)]' : 'text-[var(--text-muted)]'}>{t.icon}</span>
                  <span>{t.title}</span>
                </div>
                <div className="mt-1 font-mono text-[10px] text-[var(--text-muted)] truncate">{t.repoRef}</div>
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'ols' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 term-panel p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  {lang === 'en' ? 'OLS: FDI Net Inflows (% GDP) → Annual GDP Growth (%)' : 'OLS: Приток ПИИ (% ВВП) → Рост ВВП (%)'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">2000–2025 WDI observations</p>
              </div>
              <select
                value={olsCountry}
                onChange={(e) => setOlsCountry(e.target.value)}
                className="term-input px-3 py-1.5 text-xs font-semibold"
              >
                {COUNTRIES.filter((c) => c.iso3 !== 'WLD').map((c) => (
                  <option key={c.iso3} value={c.iso3}>
                    {c.name[lang]} ({c.iso3})
                  </option>
                ))}
              </select>
            </div>
            <div className="h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 12, right: 20, bottom: 18, left: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis type="number" dataKey="x" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                  <YAxis type="number" dataKey="y" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                  <ReferenceLine x={0} stroke="var(--border-strong)" />
                  <ReferenceLine y={0} stroke="var(--border-strong)" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const pt = payload[0].payload as { x: number; y: number; label?: string };
                      if (!pt.label) return null;
                      return (
                        <div style={tooltipStyle} className="p-2.5 shadow-md">
                          <div className="font-mono font-bold mb-1">
                            {COUNTRY_MAP[olsCountry]?.name[lang]} · {pt.label}
                          </div>
                          <div>FDI: <span className="font-mono">{pt.x.toFixed(2)}% GDP</span></div>
                          <div>GDP Growth: <span className="font-mono">{pt.y.toFixed(2)}%</span></div>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={olsData?.points ?? []} fill="#00803d" />
                  <Scatter data={olsLineEndpoints} fill="#cca25e" line={{ stroke: '#cca25e', strokeWidth: 2.5 }} shape={() => <g />} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="term-panel p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold uppercase text-[var(--accent-gold)]">
                {lang === 'en' ? 'OLS Summary' : 'Параметры OLS'}
              </h3>
              <a
                href="https://github.com/Maduagwuna-tech/nigeria-fdi-economic-growth"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-mono text-[var(--accent-teal)] hover:underline inline-flex items-center gap-1"
              >
                GitHub <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            {olsData && (
              <>
                <div className="term-panel-alt p-3 font-mono text-xs text-[var(--accent-teal)]">
                  GDP_growth = {olsData.intercept.toFixed(2)} {olsData.slope >= 0 ? '+' : '-'} {Math.abs(olsData.slope).toFixed(3)} × FDI_%GDP
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { k: 'R² (Fit)', v: `${(olsData.rSquared * 100).toFixed(1)}%` },
                    { k: 'Pearson r', v: olsData.pearsonR.toFixed(3) },
                    { k: 't-stat (β₁)', v: olsData.tStat.toFixed(2) },
                    { k: 'Obs (n)', v: String(olsData.n) },
                  ].map((s) => (
                    <div key={s.k} className="term-panel-alt p-3">
                      <div className="text-[10px] font-mono text-[var(--text-muted)]">{s.k}</div>
                      <div className="text-base font-bold font-mono text-[var(--text-primary)]">{s.v}</div>
                    </div>
                  ))}
                </div>
                <div className="term-panel-alt p-3.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {olsData.slope > 0
                    ? lang === 'en'
                      ? `Each +1.0 pp increase in FDI/GDP historically aligns with +${olsData.slope.toFixed(2)} pp real GDP growth (r = ${olsData.pearsonR.toFixed(2)}).`
                      : `Рост ПИИ на +1,0 п.п. ВВП исторически ассоциируется с ускорением ВВП на +${olsData.slope.toFixed(2)} п.п. (r = ${olsData.pearsonR.toFixed(2)}).`
                    : lang === 'en'
                      ? `Weak synchronous slope (β₁ = ${olsData.slope.toFixed(2)}) reflects commodity capex lags—underscoring Baiterek's pivot to faster-yielding industrial FDI.`
                      : `Слабый синхронный наклон (β₁ = ${olsData.slope.toFixed(2)}) отражает лаги сырьевых мегапроектов — аргумент в пользу несырьевых проектов БРК и QIC.`}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {mode === 'stability' && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <div className="xl:col-span-2 term-panel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  {lang === 'en'
                    ? 'WGI Political Stability (GOV_WGI_PV.EST) vs. 5-Yr Avg FDI (% GDP)'
                    : 'Политическая стабильность WGI vs Средний приток ПИИ (% ВВП)'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Kazakhstan highlighted in gold · inspired by srougy/fdi-political-stability-analysis
                </p>
              </div>
              <a
                href="https://github.com/srougy/fdi-political-stability-analysis"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-mono text-[var(--accent-teal)] hover:underline inline-flex items-center gap-1"
              >
                GitHub <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="h-[340px]">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 14, right: 20, bottom: 16, left: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                  <XAxis type="number" dataKey="x" domain={[-1.5, 1.5]} tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                  <YAxis type="number" dataKey="y" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                  <ZAxis range={[90, 240]} />
                  <ReferenceLine x={0} stroke="var(--border-strong)" strokeDasharray="4 4" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const pt = payload[0].payload as { label: string; x: number; y: number };
                      return (
                        <div style={tooltipStyle} className="p-2.5 shadow-md">
                          <div className="font-bold mb-1">{pt.label}</div>
                          <div className="font-mono">WGI: {pt.x}</div>
                          <div className="font-mono">5-Yr FDI: {pt.y}% GDP</div>
                        </div>
                      );
                    }}
                  />
                  <Scatter data={stabilityModel?.points.filter((p) => !p.highlight) ?? []} fill="#003318" />
                  <Scatter data={stabilityModel?.points.filter((p) => p.highlight) ?? []} fill="#cca25e" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="term-panel p-5 space-y-3">
            <h3 className="text-xs font-mono font-bold uppercase text-[var(--accent-gold)]">
              {lang === 'en' ? 'WGI Peer Ranking' : 'Рейтинг стабильности WGI'}
            </h3>
            <div className="space-y-1.5">
              {(stabilityModel?.points ?? [])
                .slice()
                .sort((a, b) => b.x - a.x)
                .map((pt) => (
                  <div
                    key={pt.label}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs border ${
                      pt.highlight
                        ? 'bg-[var(--accent-gold-soft)] border-[var(--accent-gold)] font-semibold text-[var(--text-primary)]'
                        : 'bg-[var(--bg-panel-alt)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    <span>{pt.label}</span>
                    <span className="font-mono">
                      <span className={pt.x >= 0 ? 'text-[var(--accent-teal)]' : 'text-[var(--accent-gold)]'}>
                        {pt.x > 0 ? `+${pt.x}` : pt.x}
                      </span>
                      <span className="text-[var(--text-muted)] ml-3">{pt.y}%</span>
                    </span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {mode === 'outliers' && (
        <div className="term-panel p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)]">
                {lang === 'en' ? 'Z-Score Structural Anomaly Detector (2000–2025)' : 'Z-Score детектор структурных шоков ПИИ'}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">Me1rem/Socio-economic-analysis methodology</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={outlierCountry}
                onChange={(e) => setOutlierCountry(e.target.value)}
                className="term-input px-3 py-1.5 text-xs font-semibold"
              >
                {COUNTRIES.filter((c) => c.iso3 !== 'WLD').map((c) => (
                  <option key={c.iso3} value={c.iso3}>
                    {c.name[lang]}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono">
                <span>|Z| ≥</span>
                <input
                  type="range"
                  min="1.0"
                  max="2.2"
                  step="0.05"
                  value={zThreshold}
                  onChange={(e) => setZThreshold(Number(e.target.value))}
                  className="w-24 accent-[#00803d]"
                />
                <span className="text-[var(--text-primary)] font-bold">{zThreshold.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={outliers} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis dataKey="year" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `Z=${v}`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `${v}%`} />
                <ReferenceLine yAxisId="left" y={zThreshold} stroke="#00803d" strokeDasharray="4 4" />
                <ReferenceLine yAxisId="left" y={-zThreshold} stroke="#c0392b" strokeDasharray="4 4" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar yAxisId="left" dataKey="zScore" name="FDI Z-Score" radius={[3, 3, 0, 0]}>
                  {outliers.map((o) => (
                    <Cell key={o.year} fill={o.direction === 'surge' ? '#00803d' : o.direction === 'shock' ? '#c0392b' : '#475569'} />
                  ))}
                </Bar>
                <Line yAxisId="right" type="monotone" dataKey="inflation" name="CPI Inflation (%)" stroke="#cca25e" strokeWidth={2.2} dot={{ r: 2.5 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b term-divider text-[var(--text-muted)] font-mono text-[11px]">
                  <th className="py-2 pr-4">Year</th>
                  <th className="py-2 pr-4">Signal</th>
                  <th className="py-2 pr-4">FDI (US$)</th>
                  <th className="py-2 pr-4">GDP %</th>
                  <th className="py-2 pr-4">CPI %</th>
                  <th className="py-2">Z-Score</th>
                </tr>
              </thead>
              <tbody className="divide-y term-divider font-mono">
                {outliers.filter((o) => o.isOutlier).map((o) => (
                  <tr key={o.year} className="hover:bg-[var(--bg-hover)]">
                    <td className="py-2 pr-4 font-bold text-[var(--text-primary)]">{o.year}</td>
                    <td className="py-2 pr-4 font-sans">
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          o.direction === 'surge'
                            ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]'
                            : 'bg-rose-500/15 text-[var(--accent-rose)]'
                        }`}
                      >
                        {o.direction === 'surge' ? (lang === 'en' ? 'Surge' : 'Всплеск') : lang === 'en' ? 'Shock' : 'Шок'}
                      </span>
                    </td>
                    <td className="py-2 pr-4 text-[var(--text-primary)]">{formatIndicatorValue(o.fdiUsd, 'usd')}</td>
                    <td className="py-2 pr-4 text-[var(--text-secondary)]">{o.gdpGrowth !== null ? `${o.gdpGrowth.toFixed(1)}%` : '—'}</td>
                    <td className="py-2 pr-4 text-[var(--text-secondary)]">{o.inflation !== null ? `${o.inflation.toFixed(1)}%` : '—'}</td>
                    <td className={`py-2 font-bold ${o.zScore > 0 ? 'text-[var(--accent-teal)]' : 'text-[var(--accent-rose)]'}`}>
                      {o.zScore > 0 ? `+${o.zScore}` : o.zScore}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {mode === 'agro-miga' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          <div className="term-panel p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  {lang === 'en' ? 'Agriculture vs. Manufacturing Value Added (% GDP)' : 'АПК и Обрабатывающая промышленность (% ВВП)'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">FAO-FDI sectoral lens for AKK & DBK</p>
              </div>
              <a
                href="https://github.com/ShazMoghaddam/FAO-FDI-Analysis-World-Bank-Open-Data"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-mono text-[var(--accent-teal)] hover:underline inline-flex items-center gap-1"
              >
                FAO Repo <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="h-[290px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sectoralBenchmarks} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--chart-axis)' }} tickFormatter={(v) => `${v}%`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v: unknown) => [`${v}% GDP`]} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="agroPctGdp" name="Agriculture (NV.AGR.TOTL.ZS)" fill="#00803d" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="manfPctGdp" name="Manufacturing (NV.IND.MANF.ZS)" fill="#003318" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="term-panel p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  {lang === 'en' ? 'MIGA Guarantees ↔ Baiterek ECA Playbook' : 'Гарантии MIGA ↔ ЭКА Казахстана (Байтерек)'}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">Omar-Elsaeed/MIGA-Issued-Projects framework</p>
              </div>
              <a
                href="https://github.com/Omar-Elsaeed/MIGA-Issued-Projects"
                target="_blank"
                rel="noreferrer"
                className="text-xs font-mono text-[var(--accent-teal)] hover:underline inline-flex items-center gap-1"
              >
                MIGA Repo <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="space-y-2.5">
              {[
                {
                  t: lang === 'en' ? 'Currency Transfer & Convertibility' : 'Ограничения конвертации валюты',
                  m: 'MIGA Transfer Restriction Cover (15–20 yrs)',
                  b: lang === 'en' ? 'ECA FX Export Proceeds Insurance + DBK FX lending' : 'Страхование валютной выручки ЭКА + займы БРК',
                },
                {
                  t: lang === 'en' ? 'Contract / Offtake Default Risk' : 'Риск нарушения контрактов и офтейка',
                  m: 'MIGA Breach of Contract & NHSO Guarantees',
                  b: lang === 'en' ? 'Baiterek Investment Order + ECA Commercial/Political Cover' : 'Инвестиционный заказ Байтерека + гарантии ЭКА',
                },
                {
                  t: lang === 'en' ? 'Agro & Industrial Greenfield Capex' : 'Гринфилд-проекты АПК и переработки',
                  m: 'MIGA Energy Transition & Agribusiness Facilities',
                  b: lang === 'en' ? 'QIC Equity Co-Investment + AKK / IDF Leasing' : 'Соинвестирование QIC + лизинг АКК / ФРП',
                },
              ].map((x) => (
                <div key={x.t} className="term-panel-alt p-3 space-y-1">
                  <div className="text-xs font-bold text-[var(--text-primary)]">{x.t}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">MIGA: {x.m}</div>
                  <div className="text-[11px] text-[var(--accent-teal)]">Baiterek: {x.b}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
