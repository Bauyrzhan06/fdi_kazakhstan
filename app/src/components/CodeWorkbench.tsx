import React, { useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Play,
  Table2,
  Terminal,
} from 'lucide-react';
import type { Lang, WdiSnapshot } from '../types';
import { COUNTRIES, WDI_INDICATORS } from '../data/catalog';
import {
  downloadTextFile,
  fetchWorldBankLive,
  generateCodeSnippet,
} from '../utils/analytics';
import { IndicatorReference } from './IndicatorReference';

interface CodeWorkbenchProps {
  lang: Lang;
  initialTool: string;
  snapshot: WdiSnapshot;
}

const TOOL_OPTIONS = [
  { id: 'wbgapi', label: 'tgherzog/wbgapi', tag: 'Python' },
  { id: 'data360-mcp', label: 'worldbank/data360-mcp', tag: 'Official MCP' },
  { id: 'wbdata', label: 'OliverSherouse/wbdata', tag: 'Python' },
  { id: 'world_bank_data', label: 'mwouts/world_bank_data', tag: 'Python' },
  { id: 'wdi-r', label: 'vincentarelbundock/WDI', tag: 'R' },
  { id: 'wbstats-r', label: 'gshs-ornl/wbstats', tag: 'R' },
  { id: 'sqlite', label: 'phiresky/wdi-sqlite', tag: 'SQLite' },
  { id: 'rest-api', label: 'World Bank REST API v2', tag: 'cURL' },
];

export const CodeWorkbench: React.FC<CodeWorkbenchProps> = ({ lang, initialTool, snapshot }) => {
  const [subTab, setSubTab] = useState<'code' | 'indicators'>('code');
  const [tool, setTool] = useState<string>(initialTool || 'wbgapi');
  const [indicators, setIndicators] = useState<string[]>([
    'BX.KLT.DINV.CD.WD',
    'BX.KLT.DINV.WD.GD.ZS',
  ]);
  const [countries, setCountries] = useState<string[]>(['KAZ', 'UZB', 'AZE', 'MYS']);
  const [startYear, setStartYear] = useState<number>(2018);
  const [endYear, setEndYear] = useState<number>(2025);
  const [copied, setCopied] = useState(false);

  const [running, setRunning] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<{
    url: string;
    lastUpdated: string;
    rows: Array<{ country: string; iso3: string; year: string; value: number | null }>;
  } | null>(null);

  React.useEffect(() => {
    if (initialTool) {
      setTool(initialTool);
      setSubTab('code');
    }
  }, [initialTool]);

  const snippet = useMemo(
    () => generateCodeSnippet(tool, indicators, countries, startYear, endYear),
    [tool, indicators, countries, startYear, endYear],
  );

  const toggleIndicator = (code: string) => {
    setIndicators((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((i) => i !== code)
          : prev
        : [...prev, code],
    );
  };

  const toggleCountry = (iso: string) => {
    setCountries((prev) =>
      prev.includes(iso)
        ? prev.length > 1
          ? prev.filter((c) => c !== iso)
          : prev
        : [...prev, iso],
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleRunLiveApi = async () => {
    const primaryInd = indicators[0] || 'BX.KLT.DINV.CD.WD';
    const url = `https://api.worldbank.org/v2/country/${countries.join(';')}/indicator/${primaryInd}?format=json&date=${startYear}:${endYear}&per_page=1000`;
    setRunning(true);
    setLiveError(null);
    try {
      const res = await fetchWorldBankLive(countries, primaryInd, startYear, endYear);
      const flatRows = res.rawRows
        .filter((r) => r.value !== null && r.value !== undefined)
        .slice(0, 24)
        .map((r) => ({
          country: String((r.country as { value?: string })?.value ?? ''),
          iso3: String(r.countryiso3code ?? ''),
          year: String(r.date ?? ''),
          value: typeof r.value === 'number' ? r.value : null,
        }));
      setLiveResult({ url, lastUpdated: res.lastUpdated, rows: flatRows });
    } catch (err) {
      setLiveError(err instanceof Error ? err.message : 'Network error querying World Bank API');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-mode Toggle: Code Generator vs WDI Reference & Disclaimer */}
      <div className="term-panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSubTab('code')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition ${
              subTab === 'code'
                ? 'bg-[var(--accent-teal)] text-white border-transparent'
                : 'bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            <Terminal className="w-4 h-4" />
            {lang === 'en' ? 'API & SDK Code Generator' : 'Генератор кода API / SDK'}
          </button>
          <button
            onClick={() => setSubTab('indicators')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition ${
              subTab === 'indicators'
                ? 'bg-[var(--accent-teal)] text-white border-transparent'
                : 'bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
            }`}
          >
            <Table2 className="w-4 h-4" />
            {lang === 'en' ? 'WDI Indicator Codes (Section 4) & Disclaimer' : 'Коды WDI (Раздел 4) и Дисклеймер'}
          </button>
        </div>
      </div>

      {subTab === 'indicators' ? (
        <IndicatorReference lang={lang} snapshot={snapshot} />
      ) : (
        <>
          <div className="term-panel p-5 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {TOOL_OPTIONS.map((t) => {
                const active = tool === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setTool(t.id)}
                    className={`text-left px-3 py-2.5 rounded-lg border text-xs cursor-pointer transition ${
                      active
                        ? 'bg-[var(--accent-teal-soft)] text-[var(--text-primary)] border-[var(--accent-teal)]'
                        : 'bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="font-semibold truncate">{t.label}</div>
                    <div className="text-[10px] font-mono text-[var(--accent-gold)] mt-0.5">{t.tag}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-5 term-panel p-5 space-y-4">
              <div>
                <div className="text-[11px] font-mono font-bold text-[var(--accent-gold)] uppercase mb-2">
                  {lang === 'en' ? '1. WDI Indicators' : '1. Индикаторы WDI'}
                </div>
                <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1">
                  {WDI_INDICATORS.map((ind) => {
                    const checked = indicators.includes(ind.code);
                    return (
                      <label
                        key={ind.code}
                        className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer ${
                          checked
                            ? 'bg-[var(--accent-teal-soft)] border-[var(--accent-teal)]'
                            : 'bg-[var(--bg-panel-alt)] border-[var(--border-subtle)]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleIndicator(ind.code)}
                          className="mt-0.5 accent-[#00803d]"
                        />
                        <div className="min-w-0">
                          <div className="font-mono font-semibold text-[var(--text-primary)] text-[11px]">
                            {ind.code}
                          </div>
                          <div className="text-[var(--text-muted)] truncate">{ind.shortName[lang]}</div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-mono font-bold text-[var(--accent-gold)] uppercase mb-2">
                  {lang === 'en' ? '2. Economies (ISO3)' : '2. Страны (ISO3)'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {COUNTRIES.filter((c) => c.iso3 !== 'WLD').map((c) => {
                    const selected = countries.includes(c.iso3);
                    return (
                      <button
                        key={c.iso3}
                        onClick={() => toggleCountry(c.iso3)}
                        className={`px-2.5 py-1 rounded-md text-xs font-mono font-semibold border cursor-pointer ${
                          selected
                            ? 'bg-[var(--accent-teal)] text-white border-transparent'
                            : 'bg-[var(--bg-panel-alt)] text-[var(--text-muted)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {c.iso3}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-[var(--text-muted)] mb-1">Start</label>
                  <input
                    type="number"
                    min={1990}
                    max={2024}
                    value={startYear}
                    onChange={(e) => setStartYear(Number(e.target.value))}
                    className="term-input w-full px-3 py-1.5 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-[var(--text-muted)] mb-1">End</label>
                  <input
                    type="number"
                    min={1991}
                    max={2025}
                    value={endYear}
                    onChange={(e) => setEndYear(Number(e.target.value))}
                    className="term-input w-full px-3 py-1.5 font-mono text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="xl:col-span-7 space-y-5">
              <div className="rounded-xl border border-slate-800 bg-[#050912] overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0C1425] border-b border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
                    <Code2 className="w-4 h-4 text-[#E5B85C]" />
                    <span>{snippet.filename}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/15 text-white text-xs cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copied ? (lang === 'en' ? 'Copied' : 'Скопировано') : lang === 'en' ? 'Copy' : 'Копировать'}
                    </button>
                    <button
                      onClick={() => downloadTextFile(snippet.filename, snippet.code)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#00803d] text-white text-xs font-bold cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {lang === 'en' ? 'Download' : 'Скачать'}
                    </button>
                  </div>
                </div>
                <pre className="p-4 text-xs font-mono text-slate-100 overflow-x-auto leading-relaxed">
                  <code>{snippet.code}</code>
                </pre>
              </div>

              <div className="term-panel p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      {lang === 'en' ? 'Live World Bank API v2 Runner' : 'Тестер живого API Всемирного банка'}
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      CORS query for {indicators[0]} ({countries.join(', ')})
                    </p>
                  </div>
                  <button
                    onClick={handleRunLiveApi}
                    disabled={running}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent-teal)] text-white text-xs font-bold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {running ? (lang === 'en' ? 'Querying...' : 'Запрос...') : lang === 'en' ? 'Run Live Query' : 'Выполнить'}
                  </button>
                </div>

                {liveError && <div className="p-3 rounded-lg bg-rose-500/15 text-[var(--accent-rose)] text-xs">{liveError}</div>}

                {liveResult && (
                  <div className="space-y-2.5">
                    <div className="term-panel-alt p-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <a
                        href={liveResult.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-[var(--accent-cyan)] hover:underline truncate max-w-[420px] inline-flex items-center gap-1"
                      >
                        {liveResult.url} <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                      <span className="font-mono text-[var(--text-muted)]">{liveResult.lastUpdated}</span>
                    </div>
                    <div className="overflow-x-auto max-h-[220px]">
                      <table className="w-full text-xs text-left border-collapse font-mono">
                        <thead className="sticky top-0 bg-[var(--bg-panel)] border-b term-divider text-[var(--text-muted)]">
                          <tr>
                            <th className="py-1.5 pr-3">ISO3</th>
                            <th className="py-1.5 pr-3 font-sans">Economy</th>
                            <th className="py-1.5 pr-3">Year</th>
                            <th className="py-1.5 text-right">Value</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y term-divider">
                          {liveResult.rows.map((r, i) => (
                            <tr key={i}>
                              <td className="py-1.5 pr-3 font-bold text-[var(--text-primary)]">{r.iso3}</td>
                              <td className="py-1.5 pr-3 font-sans text-[var(--text-secondary)]">{r.country}</td>
                              <td className="py-1.5 pr-3 text-[var(--text-muted)]">{r.year}</td>
                              <td className="py-1.5 text-right text-[var(--accent-teal)]">
                                {r.value !== null ? r.value.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
