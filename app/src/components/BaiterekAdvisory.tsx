import React, { useMemo, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Landmark,
  Printer,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type { Lang, NbkDataset, ProjectInput, WdiSnapshot } from '../types';
import {
  BAITEREK_SUBSIDIARIES,
  KAZ_REGIONS,
  SECTORS,
  evaluateBaiterekDeal,
} from '../data/baiterekData';

interface BaiterekAdvisoryProps {
  lang: Lang;
  snapshot: WdiSnapshot;
  nbk: NbkDataset;
}

const PRESET_DEALS: Array<{ label: { en: string; ru: string }; data: ProjectInput }> = [
  {
    label: { en: 'Agro Deep Processing ($65M)', ru: 'Глубокая переработка зерна ($65M)' },
    data: {
      projectName: 'North KZ Deep Grain & Gluten Processing Complex',
      sector: 'agro',
      capexUsdM: 65,
      foreignEquityPct: 35,
      exportSharePct: 75,
      region: 'Kostanay / North KZ (Agro & Machinery)',
      riskSensitivity: 'medium',
      esgAligned: true,
    },
  },
  {
    label: { en: 'Green Energy & Hydrogen ($240M)', ru: 'ВИЭ и зелёная энергетика ($240M)' },
    data: {
      projectName: 'Mangystau Hybrid Wind & Green Ammonia Facility',
      sector: 'energy-esg',
      capexUsdM: 240,
      foreignEquityPct: 30,
      exportSharePct: 80,
      region: 'Mangystau / Atyrau (Caspian Corridor & Energy)',
      riskSensitivity: 'high',
      esgAligned: true,
    },
  },
  {
    label: { en: 'Critical Minerals Refining ($120M)', ru: 'Переработка редкоземов ($120M)' },
    data: {
      projectName: 'East KZ Battery-Grade Refining & Cathode Plant',
      sector: 'manufacturing',
      capexUsdM: 120,
      foreignEquityPct: 40,
      exportSharePct: 85,
      region: 'East KZ / Abai (Critical Minerals & Processing)',
      riskSensitivity: 'high',
      esgAligned: true,
    },
  },
  {
    label: { en: 'Middle Corridor Logistics ($85M)', ru: 'Логистика Срединного коридора ($85M)' },
    data: {
      projectName: 'Trans-Caspian Intermodal Container Terminal',
      sector: 'infrastructure',
      capexUsdM: 85,
      foreignEquityPct: 25,
      exportSharePct: 60,
      region: 'Almaty / Almaty Region',
      riskSensitivity: 'medium',
      esgAligned: false,
    },
  },
];

export const BaiterekAdvisory: React.FC<BaiterekAdvisoryProps> = ({ lang, snapshot, nbk }) => {
  const [input, setInput] = useState<ProjectInput>(PRESET_DEALS[0].data);
  const [copiedMemo, setCopiedMemo] = useState(false);

  const kazAvgAnnualFdiUsdM = useMemo(() => {
    const s = snapshot.data['BX.KLT.DINV.CD.WD']?.['KAZ'] ?? {};
    const vals = Object.entries(s)
      .filter(([yr, v]) => Number(yr) >= 2015 && v > 0)
      .map(([, v]) => v);
    if (vals.length === 0) return 4500;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length / 1e6);
  }, [snapshot]);

  const nbkLatestGrossM = nbk.flows.y.gross_in[nbk.flows.y.gross_in.length - 1] ?? 20419;

  const recommendation = useMemo(
    () => evaluateBaiterekDeal(input, kazAvgAnnualFdiUsdM),
    [input, kazAvgAnnualFdiUsdM],
  );

  const totalStack =
    recommendation.structure.foreignEquityUsdM +
    recommendation.structure.baiterekEquityUsdM +
    recommendation.structure.baiterekDebtUsdM +
    recommendation.structure.commercialCoDebtUsdM || 1;

  const copyInvestmentMemo = () => {
    const memo = [
      `BAITEREK NATIONAL INVESTMENT HOLDING — FDI DEAL SCREENING BRIEF`,
      `================================================================`,
      `Project: ${input.projectName}`,
      `Region: ${input.region}`,
      `Total CAPEX: $${input.capexUsdM}M | Foreign Equity: ${input.foreignEquityPct}% ($${recommendation.structure.foreignEquityUsdM}M)`,
      `Export Share: ${input.exportSharePct}% | ESG Aligned: ${input.esgAligned ? 'Yes' : 'No'}`,
      `Strategic Alignment Score: ${recommendation.strategicScore}/100`,
      `Benchmarks: ${recommendation.fdiShareOfKazAnnualPct}% of WDI 10-yr avg net FDI ($${kazAvgAnnualFdiUsdM}M) | ${((recommendation.structure.foreignEquityUsdM / nbkLatestGrossM) * 100).toFixed(2)}% of NBK Gross Inflow ($${(nbkLatestGrossM / 1000).toFixed(1)}B)`,
      ``,
      `RECOMMENDED BAITEREK UMBRELLA STRUCTURE:`,
      `- Lead Subsidiary: ${recommendation.leadSubsidiary.name.en} (${recommendation.leadSubsidiary.acronym})`,
      `- Foreign Sponsor Equity: $${recommendation.structure.foreignEquityUsdM}M`,
      `- Baiterek / QIC Co-Equity: $${recommendation.structure.baiterekEquityUsdM}M`,
      `- Baiterek Group Senior Debt / Leasing: $${recommendation.structure.baiterekDebtUsdM}M`,
      `- Commercial / DFI Co-Financing Debt: $${recommendation.structure.commercialCoDebtUsdM}M`,
      `- ECA / MIGA Political & Export Risk Cover: $${recommendation.structure.ecaGuaranteeCoverUsdM}M`,
    ].join('\n');
    navigator.clipboard.writeText(memo);
    setCopiedMemo(true);
    setTimeout(() => setCopiedMemo(false), 2000);
  };

  return (
    <div className="space-y-5">
      {/* Header Panel */}
      <div className="term-panel p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent-gold)] uppercase tracking-wider">
              <Landmark className="w-3.5 h-3.5" />
              {lang === 'en'
                ? 'BAITEREK SINGLE-WINDOW INVESTMENT STRUCTURING WORKBENCH'
                : 'ИНСТРУМЕНТ СТРУКТУРИРОВАНИЯ СДЕЛОК НУХ «БАЙТЕРЕК»'}
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">
              {lang === 'en'
                ? 'FDI Deal Screening & Umbrella Subsidiary Matcher'
                : 'Скрининг проектов ПИИ и подбор инструментов дочерних организаций'}
            </h1>
            <p className="text-xs text-[var(--text-muted)] max-w-3xl">
              {lang === 'en'
                ? 'Calibrates project FDI impact against both NBK Gross Inflows ($20.4B) and World Bank WDI Net Inflows, matching optimal DBK, QIC, ECA, AKK, IDF & Damu instruments.'
                : 'Оценивает вклад проекта относительно валового притока НБРК ($20,4 млрд) и WDI, подбирает оптимальный пакет БРК, QIC, ЭКА, АКК, ФРП и Даму.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 no-print">
            <button
              onClick={copyInvestmentMemo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent-teal)] hover:opacity-90 text-white text-xs font-bold cursor-pointer transition"
            >
              {copiedMemo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedMemo ? (lang === 'en' ? 'Copied!' : 'Скопировано!') : lang === 'en' ? 'Copy IC Memo' : 'Копировать справку'}
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] text-xs font-semibold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              {lang === 'en' ? 'Print Brief' : 'Печать'}
            </button>
          </div>
        </div>

        <div className="pt-3 border-t term-divider flex flex-wrap items-center gap-2 no-print">
          <span className="text-[11px] font-mono text-[var(--text-muted)] mr-1">
            {lang === 'en' ? 'SCENARIOS:' : 'КЕЙСЫ:'}
          </span>
          {PRESET_DEALS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => setInput(p.data)}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-panel-alt)] hover:border-[var(--accent-teal)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] cursor-pointer transition"
            >
              {p.label[lang]}
            </button>
          ))}
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Form */}
        <div className="xl:col-span-5 term-panel p-5 space-y-4">
          <h2 className="text-xs font-mono font-bold text-[var(--accent-gold)] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            {lang === 'en' ? 'Project Parameters' : 'Параметры проекта'}
          </h2>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                {lang === 'en' ? 'Project Title' : 'Наименование проекта'}
              </label>
              <input
                type="text"
                value={input.projectName}
                onChange={(e) => setInput({ ...input, projectName: e.target.value })}
                className="term-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                {lang === 'en' ? 'Priority Sector' : 'Приоритетная отрасль'}
              </label>
              <select
                value={input.sector}
                onChange={(e) => setInput({ ...input, sector: e.target.value as ProjectInput['sector'] })}
                className="term-input w-full px-3 py-2 text-xs"
              >
                {SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                {lang === 'en' ? 'Target Region in Kazakhstan' : 'Регион реализации'}
              </label>
              <select
                value={input.region}
                onChange={(e) => setInput({ ...input, region: e.target.value })}
                className="term-input w-full px-3 py-2 text-xs"
              >
                {KAZ_REGIONS.map((r) => (
                  <option key={r.en} value={r.en}>
                    {r[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--text-secondary)]">{lang === 'en' ? 'Total CAPEX' : 'Общий CAPEX'}</span>
                  <span className="font-mono font-bold text-[var(--text-primary)]">${input.capexUsdM}M</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={500}
                  step={5}
                  value={input.capexUsdM}
                  onChange={(e) => setInput({ ...input, capexUsdM: Number(e.target.value) })}
                  className="w-full accent-[#00803d]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--text-secondary)]">
                    {lang === 'en' ? 'Foreign Equity Share' : 'Доля иностр. капитала'}
                  </span>
                  <span className="font-mono font-bold text-[var(--accent-teal)]">{input.foreignEquityPct}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={80}
                  step={5}
                  value={input.foreignEquityPct}
                  onChange={(e) => setInput({ ...input, foreignEquityPct: Number(e.target.value) })}
                  className="w-full accent-[#00803d]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--text-secondary)]">
                    {lang === 'en' ? 'Export Revenue Share' : 'Доля экспорта'}
                  </span>
                  <span className="font-mono font-bold text-[var(--accent-gold)]">{input.exportSharePct}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={input.exportSharePct}
                  onChange={(e) => setInput({ ...input, exportSharePct: Number(e.target.value) })}
                  className="w-full accent-[#cca25e]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--text-muted)] mb-1">
                  {lang === 'en' ? 'Risk Sensitivity' : 'Риск-профиль'}
                </label>
                <div className="flex rounded-lg border border-[var(--border-subtle)] p-0.5 bg-[var(--bg-panel-alt)] text-xs">
                  {(['low', 'medium', 'high'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setInput({ ...input, riskSensitivity: lvl })}
                      className={`flex-1 py-1.5 rounded-md font-semibold cursor-pointer ${
                        input.riskSensitivity === lvl
                          ? 'bg-[var(--accent-teal)] text-white'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {lvl === 'low'
                        ? lang === 'en'
                          ? 'Low'
                          : 'Низк.'
                        : lvl === 'medium'
                          ? lang === 'en'
                            ? 'Med'
                            : 'Сред.'
                          : lang === 'en'
                            ? 'High'
                            : 'Выс.'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 p-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--accent-teal-soft)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={input.esgAligned}
                    onChange={(e) => setInput({ ...input, esgAligned: e.target.checked })}
                    className="accent-[#00803d]"
                  />
                  <span className="text-xs font-semibold text-[var(--text-primary)]">
                    {lang === 'en' ? 'Green / ESG' : 'Зелёный / ESG'}
                  </span>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Output */}
        <div className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="term-panel p-4">
              <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">
                {lang === 'en' ? 'Strategic Fit' : 'Индекс соответствия'}
              </div>
              <div className="mt-1.5 flex items-baseline gap-1">
                <span className="text-2xl font-bold font-mono text-[var(--accent-teal)]">
                  {recommendation.strategicScore}
                </span>
                <span className="text-xs text-[var(--text-muted)] font-mono">/ 100</span>
              </div>
              <div className="mt-2 h-1.5 bg-[var(--bg-panel-alt)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-teal)] rounded-full"
                  style={{ width: `${recommendation.strategicScore}%` }}
                />
              </div>
            </div>

            <div className="term-panel p-4">
              <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">
                {lang === 'en' ? 'Foreign Equity FDI' : 'Вклад иностр. капитала'}
              </div>
              <div className="mt-1.5 text-2xl font-bold font-mono text-[var(--text-primary)]">
                ${recommendation.structure.foreignEquityUsdM}M
              </div>
              <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                <span className="font-mono text-[var(--accent-teal)]">
                  {recommendation.fdiShareOfKazAnnualPct}%
                </span>{' '}
                WDI ·{' '}
                <span className="font-mono text-[var(--accent-cyan)]">
                  {((recommendation.structure.foreignEquityUsdM / nbkLatestGrossM) * 100).toFixed(2)}%
                </span>{' '}
                NBK Gross
              </div>
            </div>

            <div className="term-panel p-4">
              <div className="text-[11px] font-mono uppercase text-[var(--text-muted)]">
                {lang === 'en' ? 'ECA / MIGA Cover' : 'Гарантия ЭКА / MIGA'}
              </div>
              <div className="mt-1.5 text-2xl font-bold font-mono text-[var(--accent-gold)]">
                ${recommendation.structure.ecaGuaranteeCoverUsdM}M
              </div>
              <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                {recommendation.migaRecommended
                  ? lang === 'en'
                    ? 'Joint ECA + MIGA advised'
                    : 'Рекомендуется ЭКА + MIGA'
                  : lang === 'en'
                    ? 'Standard ECA cover'
                    : 'Стандарт ЭКА'}
              </div>
            </div>
          </div>

          {/* Capital Stack Bar */}
          <div className="term-panel p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider">
                {lang === 'en' ? 'Recommended Co-Financing Capital Stack' : 'Структура софинансирования'}
              </h3>
              <span className="font-mono text-xs text-[var(--text-muted)]">CAPEX ${input.capexUsdM}M</span>
            </div>

            <div className="h-7 rounded-lg overflow-hidden flex w-full bg-[var(--bg-panel-alt)] text-[11px] font-mono font-bold text-white">
              <div
                style={{ width: `${(recommendation.structure.foreignEquityUsdM / totalStack) * 100}%` }}
                className="bg-[#00803d] flex items-center justify-center truncate px-1"
              >
                ${recommendation.structure.foreignEquityUsdM}M
              </div>
              {recommendation.structure.baiterekEquityUsdM > 0 && (
                <div
                  style={{ width: `${(recommendation.structure.baiterekEquityUsdM / totalStack) * 100}%` }}
                  className="bg-[#cca25e] flex items-center justify-center truncate px-1"
                >
                  ${recommendation.structure.baiterekEquityUsdM}M
                </div>
              )}
              <div
                style={{ width: `${(recommendation.structure.baiterekDebtUsdM / totalStack) * 100}%` }}
                className="bg-[#003318] flex items-center justify-center truncate px-1"
              >
                ${recommendation.structure.baiterekDebtUsdM}M
              </div>
              {recommendation.structure.commercialCoDebtUsdM > 0 && (
                <div
                  style={{ width: `${(recommendation.structure.commercialCoDebtUsdM / totalStack) * 100}%` }}
                  className="bg-[#64748B] text-white flex items-center justify-center truncate px-1"
                >
                  ${recommendation.structure.commercialCoDebtUsdM}M
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {[
                { label: lang === 'en' ? 'Foreign Equity' : 'Иностр. капитал', val: recommendation.structure.foreignEquityUsdM, color: '#00803d' },
                { label: lang === 'en' ? 'QIC Co-Equity' : 'Соинвест QIC', val: recommendation.structure.baiterekEquityUsdM, color: '#cca25e' },
                { label: lang === 'en' ? 'Baiterek Debt' : 'Долг Байтерек', val: recommendation.structure.baiterekDebtUsdM, color: '#003318' },
                { label: lang === 'en' ? 'Bank / DFI Debt' : 'БВУ / МФО долг', val: recommendation.structure.commercialCoDebtUsdM, color: '#64748B' },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: item.color }} />
                  <div>
                    <div className="text-[11px] text-[var(--text-muted)]">{item.label}</div>
                    <div className="font-mono font-bold text-[var(--text-primary)]">${item.val}M</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lead & Co-Subsidiaries */}
          <div className="term-panel p-5 space-y-4">
            <div className="term-panel-alt p-4 border-l-2 border-l-[var(--accent-teal)] flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--accent-teal)]">
                  <Building2 className="w-3.5 h-3.5" />
                  {lang === 'en' ? 'Lead Structuring Subsidiary' : 'Ведущая дочерняя организация'}
                </div>
                <div className="text-sm font-bold text-[var(--text-primary)]">
                  {recommendation.leadSubsidiary.name[lang]} ({recommendation.leadSubsidiary.acronym})
                </div>
                <p className="text-xs text-[var(--text-muted)]">{recommendation.leadSubsidiary.instruments[lang]}</p>
              </div>
              <a
                href={recommendation.leadSubsidiary.url}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-mono text-[var(--accent-teal)] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                Portal <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            {recommendation.coSubsidiaries.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {recommendation.coSubsidiaries.map((item) => (
                  <div key={item.subsidiary.id} className="term-panel-alt p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
                        {item.subsidiary.acronym}
                      </span>
                      <span className="font-mono text-xs font-bold text-[var(--accent-gold)]">
                        ~${item.suggestedAllocationUsdM}M
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">
                      {item.subsidiary.name[lang]}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
                      {item.rationale[lang]}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 border-t term-divider space-y-2">
              <div className="text-[11px] font-mono uppercase text-[var(--text-muted)] flex items-center gap-1.5">
                {recommendation.migaRecommended && <ShieldAlert className="w-3.5 h-3.5 text-[var(--accent-gold)]" />}
                {lang === 'en' ? 'Investment Committee Action Checklist' : 'Чек-лист Инвестиционного комитета'}
              </div>
              <ul className="space-y-1.5">
                {recommendation.keyChecklist.map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-teal)] shrink-0 mt-0.5" />
                    <span>{step[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Ecosystem Bar */}
      <div className="term-panel p-5">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
          {lang === 'en' ? 'Baiterek Holding Umbrella Ecosystem' : 'Экосистема дочерних организаций НУХ «Байтерек»'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.values(BAITEREK_SUBSIDIARIES).map((sub) => (
            <a
              key={sub.id}
              href={sub.url}
              target="_blank"
              rel="noreferrer"
              className="term-panel-alt p-3.5 hover:border-[var(--accent-teal)] transition block group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-xs text-[var(--text-primary)] group-hover:text-[var(--accent-teal)]">
                  {sub.name[lang]}
                </span>
                <ExternalLink className="w-3 h-3 text-[var(--text-muted)]" />
              </div>
              <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">{sub.role[lang]}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
