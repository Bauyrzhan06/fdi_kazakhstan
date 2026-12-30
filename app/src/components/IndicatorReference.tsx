import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  ShieldAlert,
} from 'lucide-react';
import type { Lang, WdiSnapshot } from '../types';
import { COUNTRIES, WDI_INDICATORS } from '../data/catalog';
import {
  downloadTextFile,
  formatIndicatorValue,
  getLatestValue,
} from '../utils/analytics';

interface IndicatorReferenceProps {
  lang: Lang;
  snapshot: WdiSnapshot;
}

export const IndicatorReference: React.FC<IndicatorReferenceProps> = ({ lang, snapshot }) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [matrixIndicator, setMatrixIndicator] = useState<string>('BX.KLT.DINV.CD.WD');

  const years = ['2025', '2024', '2023', '2022', '2021', '2020', '2019'];

  const activeInd =
    WDI_INDICATORS.find((i) => i.code === matrixIndicator) ?? WDI_INDICATORS[0];

  const matrixRows = useMemo(() => {
    return COUNTRIES.filter((c) => c.iso3 !== 'WLD').map((c) => {
      const series = snapshot.data[matrixIndicator]?.[c.iso3] ?? {};
      return {
        iso3: c.iso3,
        name: c.name[lang],
        isKaz: c.iso3 === 'KAZ',
        values: years.map((y) => series[y] ?? null),
      };
    });
  }, [snapshot, matrixIndicator, lang]);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 1500);
  };

  const exportMatrixCsv = () => {
    const header = ['ISO3', 'Country', ...years].join(',');
    const body = matrixRows.map((r) =>
      [r.iso3, `"${r.name}"`, ...r.values.map((v) => (v !== null ? v : ''))].join(','),
    );
    downloadTextFile(
      `baiterek_wdi_matrix_${matrixIndicator}.csv`,
      [header, ...body].join('\n'),
      'text/csv;charset=utf-8',
    );
  };

  return (
    <div className="space-y-5">
      {/* Core Indicator Table */}
      <div className="term-panel p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-mono text-[11px] text-[var(--accent-teal)] uppercase">
              PDF SECTION 4 · WORLD BANK WDI & WGI CODES
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] mt-0.5">
              {lang === 'en'
                ? 'Official WDI Indicator Reference & BPM6 Sign Guide'
                : 'Справочник кодов WDI и методология BPM6'}
            </h2>
          </div>
          <a
            href="https://data.worldbank.org/"
            target="_blank"
            rel="noreferrer"
            className="text-xs font-mono text-[var(--accent-teal)] hover:underline inline-flex items-center gap-1"
          >
            data.worldbank.org <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="term-panel-alt p-3.5 flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
          <Info className="w-4 h-4 text-[var(--accent-gold)] shrink-0 mt-0.5" />
          <div>
            <strong className="text-[var(--text-primary)]">
              {lang === 'en' ? 'IMF BPM6 Convention: ' : 'Правило знаков МВФ BPM6: '}
            </strong>
            {lang === 'en'
              ? 'For BN.KLT.DINV.CD (FDI, net), World Bank computes Outflows minus Inflows. Negative values mean the economy is a net recipient of FDI.'
              : 'Для BN.KLT.DINV.CD (ПИИ, нетто) Всемирный банк рассчитывает Отток минус Приток. Отрицательное значение означает чистого получателя ПИИ.'}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b term-divider text-[var(--text-muted)] font-mono text-[11px] uppercase">
                <th className="py-2.5 px-2.5">{lang === 'en' ? 'Code' : 'Код'}</th>
                <th className="py-2.5 px-2.5">{lang === 'en' ? 'Description & Portal Link' : 'Описание и ссылка'}</th>
                <th className="py-2.5 px-2.5">{lang === 'en' ? 'KAZ Latest' : 'РК (посл.)'}</th>
                <th className="py-2.5 px-2.5">{lang === 'en' ? 'Baiterek Relevance' : 'Роль для Байтерека'}</th>
              </tr>
            </thead>
            <tbody className="divide-y term-divider">
              {WDI_INDICATORS.map((ind) => {
                const kazLatest = getLatestValue(snapshot, ind.code, 'KAZ');
                return (
                  <tr key={ind.code} className="hover:bg-[var(--bg-hover)] transition">
                    <td className="py-3 px-2.5 align-top whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`font-mono font-semibold px-2 py-0.5 rounded text-[11px] ${
                            ind.isCoreFdi
                              ? 'bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]'
                              : 'bg-[var(--bg-panel-alt)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {ind.code}
                        </span>
                        <button
                          onClick={() => copyCode(ind.code)}
                          className="p-1 rounded hover:bg-[var(--bg-panel-alt)] text-[var(--text-muted)] cursor-pointer"
                        >
                          {copiedCode === ind.code ? <Check className="w-3.5 h-3.5 text-[var(--accent-teal)]" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                      {ind.isCoreFdi && (
                        <div className="mt-1 font-mono text-[10px] text-[var(--accent-gold)]">
                          ★ Section 4 Core
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-2.5 align-top max-w-sm">
                      <div className="font-semibold text-[var(--text-primary)]">{ind.name[lang]}</div>
                      <a
                        href={ind.portalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-cyan)] hover:underline break-all"
                      >
                        {ind.portalUrl} <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    </td>
                    <td className="py-3 px-2.5 align-top whitespace-nowrap font-mono">
                      <div className="font-bold text-[var(--text-primary)]">
                        {formatIndicatorValue(kazLatest?.value, ind.format)}
                      </div>
                      <div className="text-[10px] text-[var(--text-muted)]">{kazLatest ? kazLatest.year : '—'}</div>
                    </td>
                    <td className="py-3 px-2.5 align-top text-[var(--text-secondary)] max-w-xs leading-relaxed">
                      {ind.baiterekRelevance[lang]}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cross-Country Data Matrix */}
      <div className="term-panel p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[var(--text-primary)]">
            {lang === 'en' ? 'Cross-Country Matrix (2019–2025)' : 'Межстрановая матрица (2019–2025)'}
          </h3>
          <div className="flex items-center gap-2">
            <select
              value={matrixIndicator}
              onChange={(e) => setMatrixIndicator(e.target.value)}
              className="term-input px-3 py-1.5 text-xs font-semibold"
            >
              {WDI_INDICATORS.map((ind) => (
                <option key={ind.code} value={ind.code}>
                  {ind.code} — {ind.shortName[lang]}
                </option>
              ))}
            </select>
            <button
              onClick={exportMatrixCsv}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent-teal)] text-white text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b term-divider text-[var(--text-muted)] font-mono text-[11px]">
                <th className="py-2 pr-4">{lang === 'en' ? 'Economy' : 'Страна'}</th>
                {years.map((y) => (
                  <th key={y} className="py-2 px-2 text-right">{y}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y term-divider">
              {matrixRows.map((row) => (
                <tr key={row.iso3} className={row.isKaz ? 'bg-[var(--accent-teal-soft)] font-semibold' : 'hover:bg-[var(--bg-hover)]'}>
                  <td className="py-2 pr-4 whitespace-nowrap text-[var(--text-primary)]">
                    <span className="font-mono text-[10px] text-[var(--text-muted)] mr-2">{row.iso3}</span>
                    {row.name}
                  </td>
                  {row.values.map((v, i) => (
                    <td
                      key={years[i]}
                      className={`py-2 px-2 text-right font-mono whitespace-nowrap ${
                        v !== null && v < 0 ? 'text-[var(--accent-rose)]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {formatIndicatorValue(v, activeInd.format)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Analytical Disclaimer (carried over from FDI-Kazakhstan) */}
      <div className="term-panel p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-[var(--accent-gold)]">
          <ShieldAlert className="w-4 h-4" />
          {lang === 'en' ? 'Methodology & Analytical Disclaimer' : 'Методология и дисклеймер'}
        </div>
        <ul className="space-y-1.5 text-xs text-[var(--text-muted)] leading-relaxed list-disc pl-5">
          <li>
            {lang === 'en'
              ? 'Informational & analytical tool only. Materials do not constitute an official position, offer, or binding investment recommendation of Baiterek National Investment Holding JSC.'
              : 'Сайт носит информационно-аналитический характер и не является официальной позицией АО «НИХ «Байтерек», офертой или инвестиционной рекомендацией.'}
          </li>
          <li>
            {lang === 'en'
              ? 'Methodological divergence: National Bank of Kazakhstan publishes direct investment on the directional principle (including gross inflows), while World Bank WDI publishes asset/liability net flows under IMF BPM6. Investor-country breakdowns reflect immediate (not ultimate) investor jurisdictions, including transit financial hubs.'
              : 'Различие методик: НБРК публикует данные по направлению вложения (включая валовый приток), Всемирный банк — по принципу активов и обязательств (РПБ6). Данные по странам отражают непосредственного инвестора, включая транзитные финцентры.'}
          </li>
          <li>
            {lang === 'en'
              ? 'Sources: National Bank of the Republic of Kazakhstan (nationalbank.kz) and World Bank Open Data (WDI / WGI / Data360).'
              : 'Источники данных: Национальный банк Республики Казахстан и Всемирный банк (WDI / WGI / Data360).'}
          </li>
        </ul>
      </div>
    </div>
  );
};
