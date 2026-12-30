import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Code2,
  Database,
  ExternalLink,
  FlaskConical,
  Info,
  Search,
  Star,
} from 'lucide-react';
import type { Lang, RepoSection } from '../types';
import { PDF_COLLECTION_DATE, REPO_CATALOG } from '../data/catalog';

interface RepoDirectoryProps {
  lang: Lang;
  onOpenSnippet: (snippetKey: string) => void;
  onOpenAnalytics: () => void;
}

export const RepoDirectory: React.FC<RepoDirectoryProps> = ({
  lang,
  onOpenSnippet,
  onOpenAnalytics,
}) => {
  const [sectionFilter, setSectionFilter] = useState<'all' | RepoSection>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REPO_CATALOG.filter((repo) => {
      if (sectionFilter !== 'all' && repo.section !== sectionFilter) return false;
      if (!q) return true;
      return (
        repo.name.toLowerCase().includes(q) ||
        repo.description[lang].toLowerCase().includes(q) ||
        repo.baiterekUseCase[lang].toLowerCase().includes(q) ||
        repo.badges.some((b) => b.toLowerCase().includes(q))
      );
    });
  }, [sectionFilter, query, lang]);

  const sections: Array<{
    id: 'all' | RepoSection;
    label: string;
    count: number;
    icon: React.ReactNode;
  }> = [
    { id: 'all', label: lang === 'en' ? 'All Repos' : 'Все', count: REPO_CATALOG.length, icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'api', label: lang === 'en' ? '1. API & MCP' : '1. API и MCP', count: REPO_CATALOG.filter((r) => r.section === 'api').length, icon: <Code2 className="w-3.5 h-3.5" /> },
    { id: 'datasets', label: lang === 'en' ? '2. Datasets & NBK' : '2. Датасеты и НБРК', count: REPO_CATALOG.filter((r) => r.section === 'datasets').length, icon: <Database className="w-3.5 h-3.5" /> },
    { id: 'analysis', label: lang === 'en' ? '3. FDI Analytics' : '3. Анализ ПИИ', count: REPO_CATALOG.filter((r) => r.section === 'analysis').length, icon: <FlaskConical className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-5">
      <div className="term-panel p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[11px] text-[var(--accent-teal)] uppercase tracking-wider">
              WORLD BANK · FDI / ПИИ · {PDF_COLLECTION_DATE} + BAUYRZHAN06/FDI_KAZAKHSTAN
            </div>
            <h1 className="text-xl font-bold text-[var(--text-primary)] mt-1">
              {lang === 'en'
                ? `Open-Source FDI Repository Compendium (${REPO_CATALOG.length} Repos)`
                : `Каталог репозиториев GitHub по ПИИ (${REPO_CATALOG.length} проектов)`}
            </h1>
          </div>
          <a
            href="https://github.com/worldbank"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel-alt)] hover:border-[var(--accent-teal)] text-xs font-mono text-[var(--text-primary)] self-start"
          >
            github.com/worldbank <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-teal)]" />
          </a>
        </div>

        <div className="term-panel-alt p-3.5 border-l-2 border-l-[var(--accent-teal)] flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
          <Info className="w-4 h-4 text-[var(--accent-teal)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[var(--text-primary)]">
              {lang === 'en' ? 'Important Note: ' : 'Важное примечание: '}
            </strong>
            {lang === 'en'
              ? 'github.com/worldbank does not maintain standalone repositories exclusively for FDI — FDI statistics are published inside World Development Indicators (WDI) and Data360. Fresh data is best fetched via Section 1 API clients or combined with NBK datasets via Bauyrzhan06/fdi_kazakhstan.'
              : 'В github.com/worldbank нет отдельных репозиториев исключительно под ПИИ — статистика публикуется внутри WDI и Data360. Свежие данные удобнее всего выгружать через API-клиенты раздела 1 и совмещать с НБРК через Bauyrzhan06/fdi_kazakhstan.'}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap gap-1.5">
            {sections.map((s) => {
              const active = sectionFilter === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setSectionFilter(s.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition ${
                    active
                      ? 'bg-[var(--accent-teal)] text-white border-transparent'
                      : 'bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  {s.icon}
                  <span>{s.label}</span>
                  <span className="font-mono text-[10px] opacity-80">({s.count})</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-64">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'en' ? 'Filter Python, R, MCP, NBK...' : 'Поиск: Python, R, MCP, НБРК...'}
              className="term-input w-full pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((repo) => {
          const isOwnRepo = repo.id === 'fdi-kazakhstan-nbk';
          return (
            <div
              key={repo.id}
              className={`term-panel p-5 flex flex-col justify-between gap-3.5 transition hover:border-[var(--accent-teal)] ${
                isOwnRepo ? 'border-l-2 border-l-[var(--accent-gold)]' : 'border-l-2 border-l-[var(--accent-teal)]'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-bold text-sm text-[var(--text-primary)] hover:text-[var(--accent-teal)] inline-flex items-center gap-1.5 break-all"
                  >
                    <span>{repo.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 text-[var(--text-muted)]" />
                  </a>
                  {repo.stars !== undefined ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-panel-alt)] text-[var(--text-secondary)] font-mono text-[11px] shrink-0">
                      <Star className="w-3 h-3 text-[var(--accent-gold)] fill-[var(--accent-gold)]" />
                      {repo.stars}
                    </span>
                  ) : isOwnRepo ? (
                    <span className="px-2 py-0.5 rounded bg-[var(--accent-gold-soft)] text-[var(--accent-gold)] font-mono text-[10px] font-bold shrink-0">
                      YOUR REPO
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {repo.official && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[var(--accent-teal-soft)] text-[var(--accent-teal)]">
                      {lang === 'en' ? 'OFFICIAL WB' : 'ОФИЦИАЛЬНЫЙ ВБ'}
                    </span>
                  )}
                  {repo.badges.map((badge) => (
                    <span
                      key={badge}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-[var(--bg-panel-alt)] text-[var(--text-muted)] border border-[var(--border-subtle)]"
                    >
                      {badge}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{repo.description[lang]}</p>

                <div className="term-panel-alt p-2.5 text-[11px]">
                  <span className="font-bold text-[var(--accent-gold)]">
                    {lang === 'en' ? 'Baiterek Use: ' : 'Для «Байтерека»: '}
                  </span>
                  <span className="text-[var(--text-muted)]">{repo.baiterekUseCase[lang]}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t term-divider">
                <a
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-[var(--accent-cyan)] hover:underline truncate max-w-[260px]"
                >
                  {repo.url}
                </a>
                {repo.snippetKey ? (
                  <button
                    onClick={() => onOpenSnippet(repo.snippetKey!)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-teal)] text-white text-xs font-bold cursor-pointer hover:opacity-90"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'Code' : 'Код'}
                  </button>
                ) : (
                  <button
                    onClick={onOpenAnalytics}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-panel-alt)] border border-[var(--border-subtle)] hover:border-[var(--accent-teal)] text-[var(--accent-teal)] text-xs font-semibold cursor-pointer"
                  >
                    <FlaskConical className="w-3.5 h-3.5" />
                    {lang === 'en' ? 'Analytics Lab' : 'Лаборатория'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
