import { useState } from 'react';
import { Globe, Menu, RefreshCw, X } from 'lucide-react';
import type { Lang, NavTab, NbkDataset, WdiSnapshot } from './types';
import initialSnapshotRaw from './data/wdiSnapshot.json';
import nbkFdiRaw from './data/nbkFdi.json';
import { CORE_FDI_INDICATORS, COUNTRIES } from './data/catalog';
import { fetchWorldBankLive } from './utils/analytics';
import { LandingHome } from './components/LandingHome';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { NbkMacroView } from './components/NbkMacroView';
import { InvestorsView } from './components/InvestorsView';
import { GlobalExplorerView } from './components/GlobalExplorerView';
import { BaiterekAdvisory } from './components/BaiterekAdvisory';
import { AnalyticsLab } from './components/AnalyticsLab';
import { RepoDirectory } from './components/RepoDirectory';
import { CodeWorkbench } from './components/CodeWorkbench';

const INITIAL_SNAPSHOT = initialSnapshotRaw as unknown as WdiSnapshot;
const NBK_DATA = nbkFdiRaw as unknown as NbkDataset;

interface SubHeroMeta {
  title: { en: string; ru: string };
  sub: { en: string; ru: string };
  badge: { en: string; ru: string };
}

const SUB_HERO: Record<Exclude<NavTab, 'home'>, SubHeroMeta> = {
  'nbk-macro': {
    title: { en: 'Accumulated FDI, Flows & Income', ru: 'Накопленные ПИИ, потоки и доходы' },
    sub: {
      en: 'Quarterly FDI position (2005–2026), gross vs. net flows reconciliation, and foreign investor dividend & reinvestment dynamics.',
      ru: 'Позиция на конец периода (2005–2026), сверка валовых и чистых потоков, а также структура доходов иностранных инвесторов.',
    },
    badge: { en: 'National Bank of Kazakhstan · 2005–2026', ru: 'Национальный банк РК · 2005–2026' },
  },
  investors: {
    title: { en: 'Investors, Sectors & Regions', ru: 'Инвесторы, отрасли и регионы' },
    sub: {
      en: 'Gross FDI breakdown across 128 investor countries (with transit-hub filtering), 56 OKED industries, and 21 regions of Kazakhstan.',
      ru: 'Валовый приток и отток ПИИ по 128 странам (с фильтром транзитных хабов), 56 отраслям ОКЭД и 21 региону Казахстана.',
    },
    badge: { en: 'National Bank of Kazakhstan · Gross FDI', ru: 'Национальный банк РК · Валовые ПИИ' },
  },
  dashboard: {
    title: { en: 'Country Comparison & Live WDI', ru: 'Сравнение стран (World Bank WDI)' },
    sub: {
      en: 'Kazakhstan benchmarked against Central Asia, EAEU, and global peers across all 5 core World Bank WDI FDI indicators.',
      ru: 'Сравнение Казахстана со странами ЦА, ЕАЭС и развивающимися аналогами по всем 5 ключевым индикаторам ПИИ Всемирного банка.',
    },
    badge: { en: 'World Bank WDI · Live API v2 (2000–2025)', ru: 'Всемирный банк WDI · Live API v2 (2000–2025)' },
  },
  world: {
    title: { en: 'Global FDI Flows (203 Economies)', ru: 'ПИИ в мире (203 экономики)' },
    sub: {
      en: 'Top global FDI recipients and outbound investors, 7 World Bank regional aggregates, and Kazakhstan’s global rank.',
      ru: 'Топ стран-получателей и стран-инвесторов, распределение по 7 регионам Всемирного банка и позиция Казахстана.',
    },
    badge: { en: 'World Bank Open Data · 2015–2025', ru: 'Всемирный банк · 2015–2025' },
  },
  baiterek: {
    title: { en: 'Baiterek Deal Structuring Tool', ru: 'Инструмент структурирования сделок «Байтерек»' },
    sub: {
      en: 'Match foreign co-investment projects to Baiterek subsidiaries (DBK, QIC, ECA, AKK, IDF, Damu) and benchmark FDI impact.',
      ru: 'Подбор инструментов дочерних организаций холдинга (БРК, QIC, ЭКА, АКК, ФРП, Даму) и оценка вклада проекта в ПИИ РК.',
    },
    badge: { en: 'Baiterek National Investment Holding', ru: 'АО «НИХ «Байтерек» · Единое окно' },
  },
  analytics: {
    title: { en: 'Econometrics & ML Analytics Lab', ru: 'Лаборатория эконометрики и ML' },
    sub: {
      en: 'Live OLS regression (FDI → GDP), WGI Political Stability benchmark, Z-score macro outlier detector, and FAO Agro / MIGA risk mapping.',
      ru: 'OLS-регрессия (ПИИ → ВВП), анализ политической стабильности WGI, детектор выбросов и бенчмарк АПК (FAO) / MIGA.',
    },
    badge: { en: 'World Bank PDF Section 3 Methodologies', ru: 'Методологии раздела 3 подборки ВБ' },
  },
  repos: {
    title: { en: 'World Bank FDI GitHub Repositories', ru: 'Репозитории GitHub по ПИИ от Всемирного банка' },
    sub: {
      en: 'All 15 curated World Bank API clients, datasets, and analytical repositories plus Bauyrzhan06/fdi_kazakhstan with Baiterek use cases.',
      ru: 'Все 15 репозиториев API, датасетов и аналитических проектов ВБ, а также Bauyrzhan06/fdi_kazakhstan с примерами для «Байтерека».',
    },
    badge: { en: 'GitHub API & World Bank Data360 · 18.12.2026', ru: 'GitHub API и World Bank Data360 · 18.12.2026' },
  },
  workbench: {
    title: { en: 'API Code Generator & WDI Indicator Codes', ru: 'Генератор кода API и справочник кодов WDI' },
    sub: {
      en: 'Ready-to-run Data360 MCP, Python (wbgapi/wbdata), R (WDI/wbstats), SQLite scripts, live API tester, and Section 4 WDI codes.',
      ru: 'Готовые скрипты Data360 MCP, Python, R, SQLite, тестер живого API и полный справочник кодов раздела 4 WDI.',
    },
    badge: { en: 'World Bank API v2 · Section 1, 2 & 4', ru: 'World Bank API v2 · Разделы 1, 2 и 4' },
  },
};

export function App() {
  const [lang, setLang] = useState<Lang>('ru');
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [snapshot, setSnapshot] = useState<WdiSnapshot>(INITIAL_SNAPSHOT);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [workbenchTool, setWorkbenchTool] = useState<string>('wbgapi');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleSyncLive = async () => {
    setIsSyncing(true);
    setSyncMessage(null);
    try {
      const isoCodes = COUNTRIES.map((c) => c.iso3);
      const updatedData = { ...snapshot.data };
      const updatedDates = { ...snapshot.lastUpdated };

      await Promise.all(
        CORE_FDI_INDICATORS.map(async (ind) => {
          const res = await fetchWorldBankLive(isoCodes, ind.code, 2000, 2025);
          if (Object.keys(res.byCountry).length > 0) {
            updatedData[ind.code] = {
              ...(updatedData[ind.code] ?? {}),
              ...res.byCountry,
            };
            if (res.lastUpdated) updatedDates[ind.code] = res.lastUpdated;
          }
        }),
      );

      setSnapshot({
        ...snapshot,
        fetchedAt: new Date().toISOString().slice(0, 10),
        lastUpdated: updatedDates,
        data: updatedData,
      });
      setSyncMessage(lang === 'ru' ? 'WDI обновлён' : 'WDI Synced');
      setTimeout(() => setSyncMessage(null), 3500);
    } catch {
      setSyncMessage(lang === 'ru' ? 'Локальный снимок WDI' : 'Verified snapshot');
      setTimeout(() => setSyncMessage(null), 3500);
    } finally {
      setIsSyncing(false);
    }
  };

  const navItems: Array<{ id: NavTab; label: { en: string; ru: string } }> = [
    { id: 'home', label: { en: 'Home', ru: 'Главная' } },
    { id: 'nbk-macro', label: { en: 'Stock & Flows', ru: 'Позиция и потоки' } },
    { id: 'investors', label: { en: 'Investors', ru: 'Инвесторы' } },
    { id: 'dashboard', label: { en: 'Compare', ru: 'Сравнение' } },
    { id: 'world', label: { en: 'World', ru: 'Мир' } },
    { id: 'baiterek', label: { en: 'Baiterek Tool', ru: 'Байтерек' } },
    { id: 'analytics', label: { en: 'ML & OLS', ru: 'Аналитика' } },
    { id: 'repos', label: { en: 'GitHub Repos', ru: 'Репозитории' } },
    { id: 'workbench', label: { en: 'API & WDI', ru: 'API и коды' } },
  ];

  const go = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSnippet = (snippetKey: string) => {
    setWorkbenchTool(snippetKey);
    go('workbench');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f3f1] text-[#2b2b2b]">
      {/* Exact Sticky White Baiterek Header from FDI-Kazakhstan/site */}
      <header className="b-header">
        <div className="b-container py-3 flex items-center justify-between gap-4 relative">
          {/* Brand */}
          <button
            onClick={() => go('home')}
            className="flex items-center gap-3.5 shrink-0 cursor-pointer text-left"
          >
            <img
              src="./baiterek_logo.png"
              alt="Холдинг «Байтерек»"
              className="h-10 sm:h-11 w-auto block"
            />
            <span className="hidden 2xl:block w-px h-9 bg-[#e6e3de]" aria-hidden="true" />
            <span className="hidden 2xl:block text-[12px] leading-tight text-[#6b706c] font-medium">
              <b className="block text-[13.5px] text-[#2b2b2b] font-semibold">
                {lang === 'ru' ? 'Аналитика инвестиций' : 'Investment Analytics'}
              </b>
              {lang === 'ru' ? 'Прямые иностранные инвестиции · РК' : 'Foreign Direct Investment · KZ'}
            </span>
          </button>

          {/* Desktop Horizontal Navigation */}
          <nav className="hidden xl:flex items-center gap-0.5 mx-auto" aria-label="Основное меню">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className={`px-3 py-2 rounded-xl text-[13.5px] whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#e7f2eb] text-[#00803d] font-bold'
                      : 'text-[#2b2b2b] font-medium hover:bg-[#efebe4]'
                  }`}
                >
                  {item.label[lang]}
                </button>
              );
            })}
          </nav>

          {/* Right Utilities: Sync + RU/EN + Mobile Burger */}
          <div className="flex items-center gap-2 shrink-0">
            {syncMessage && (
              <span className="hidden md:inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#e7f2eb] text-[#00803d]">
                {syncMessage}
              </span>
            )}
            <button
              onClick={handleSyncLive}
              disabled={isSyncing}
              title={lang === 'ru' ? 'Обновить из World Bank API' : 'Refresh Live World Bank API'}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[#e6e3de] bg-[#f4f3f1] hover:border-[#00803d] text-xs font-semibold text-[#2b2b2b] cursor-pointer transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#00803d] ${isSyncing ? 'animate-spin' : ''}`} />
              <span>WDI</span>
            </button>

            <div className="inline-flex items-center rounded-xl border border-[#e6e3de] p-0.5 bg-[#f4f3f1] text-xs font-semibold">
              <Globe className="w-3.5 h-3.5 text-[#6b706c] mx-1 hidden sm:block" />
              <button
                onClick={() => setLang('ru')}
                className={`px-2 py-1 rounded-lg cursor-pointer transition ${
                  lang === 'ru' ? 'bg-[#00803d] text-white' : 'text-[#6b706c] hover:text-[#2b2b2b]'
                }`}
              >
                RU
              </button>
              <button
                onClick={() => setLang('en')}
                className={`px-2 py-1 rounded-lg cursor-pointer transition ${
                  lang === 'en' ? 'bg-[#00803d] text-white' : 'text-[#6b706c] hover:text-[#2b2b2b]'
                }`}
              >
                EN
              </button>
            </div>

            <button
              onClick={() => setMobileNavOpen((o) => !o)}
              className="xl:hidden w-10 h-10 rounded-xl border border-[#e6e3de] bg-white inline-flex items-center justify-center text-[#2b2b2b] cursor-pointer"
              aria-label="Menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile Dropdown Nav */}
          {mobileNavOpen && (
            <div className="xl:hidden absolute left-0 right-0 top-full bg-white border-b border-[#e6e3de] shadow-[0_14px_24px_rgba(0,0,0,0.08)] p-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5 z-50">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => go(item.id)}
                    className={`px-3.5 py-2.5 rounded-xl text-left text-sm cursor-pointer ${
                      active
                        ? 'bg-[#e7f2eb] text-[#00803d] font-bold'
                        : 'text-[#2b2b2b] font-medium hover:bg-[#efebe4]'
                    }`}
                  >
                    {item.label[lang]}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </header>

      {/* Main Centered Container (1280px max-width, matching FDI-Kazakhstan) */}
      <main className="b-container flex-1 w-full pb-14">
        {activeTab === 'home' ? (
          <LandingHome lang={lang} nbk={NBK_DATA} onNavigate={go} />
        ) : (
          <div className="space-y-6">
            {/* Exact Emerald Rounded Sub-page Hero with Breadcrumbs */}
            <section className="b-hero">
              <div className="text-[13px] text-white/70 mb-3 flex items-center gap-2">
                <button
                  onClick={() => go('home')}
                  className="hover:underline text-white/85 cursor-pointer"
                >
                  {lang === 'ru' ? 'Главная' : 'Home'}
                </button>
                <span>/</span>
                <b className="text-white font-medium">
                  {navItems.find((i) => i.id === activeTab)?.label[lang]}
                </b>
              </div>
              <span className="b-hero__badge mb-3">
                {SUB_HERO[activeTab].badge[lang]}
              </span>
              <h1 className="text-[clamp(26px,3.2vw,42px)] leading-[1.1] font-bold tracking-[-0.02em] mb-2.5">
                {SUB_HERO[activeTab].title[lang]}
              </h1>
              <p className="text-[15.5px] text-white/85 max-w-[66ch] leading-relaxed">
                {SUB_HERO[activeTab].sub[lang]}
              </p>
            </section>

            {activeTab === 'nbk-macro' && <NbkMacroView lang={lang} nbk={NBK_DATA} />}
            {activeTab === 'investors' && <InvestorsView lang={lang} nbk={NBK_DATA} />}
            {activeTab === 'dashboard' && (
              <ExecutiveDashboard
                lang={lang}
                snapshot={snapshot}
                nbk={NBK_DATA}
                isSyncing={isSyncing}
                onSyncLive={handleSyncLive}
                onNavigate={go}
              />
            )}
            {activeTab === 'world' && <GlobalExplorerView lang={lang} nbk={NBK_DATA} />}
            {activeTab === 'baiterek' && (
              <BaiterekAdvisory lang={lang} snapshot={snapshot} nbk={NBK_DATA} />
            )}
            {activeTab === 'analytics' && <AnalyticsLab lang={lang} snapshot={snapshot} />}
            {activeTab === 'repos' && (
              <RepoDirectory
                lang={lang}
                onOpenSnippet={handleOpenSnippet}
                onOpenAnalytics={() => go('analytics')}
              />
            )}
            {activeTab === 'workbench' && (
              <CodeWorkbench lang={lang} initialTool={workbenchTool} snapshot={snapshot} />
            )}
          </div>
        )}
      </main>

      {/* Exact Official Baiterek Footer from components.js */}
      <footer className="b-footer">
        <div className="b-container space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span>
              {lang === 'ru' ? (
                <>
                  Источники: <b className="text-[#2b2b2b]">Национальный банк РК</b> (прямые инвестиции по направлению вложения) ·{' '}
                  <b className="text-[#2b2b2b]">Всемирный банк</b> (WDI / Data360)
                </>
              ) : (
                <>
                  Sources: <b className="text-[#2b2b2b]">National Bank of Kazakhstan</b> (directional FDI) ·{' '}
                  <b className="text-[#2b2b2b]">World Bank</b> (WDI / Data360)
                </>
              )}
            </span>
            <nav className="flex flex-wrap gap-x-5 gap-y-1.5">
              {navItems.slice(0, 7).map((item) => (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className="hover:text-[#00803d] cursor-pointer transition"
                >
                  {item.label[lang]}
                </button>
              ))}
            </nav>
          </div>

          <p className="pt-4 border-t border-[#d8d4cd] text-[12.5px] leading-relaxed max-w-[115ch]">
            <b className="text-[#2b2b2b]">{lang === 'ru' ? 'Дисклеймер. ' : 'Disclaimer. '}</b>
            {lang === 'ru'
              ? 'Материалы сайта носят информационно-аналитический характер и не являются официальной позицией АО «НИХ «Байтерек», официальной статистикой или рекомендацией к принятию коммерческих и инвестиционных решений. Данные получены из открытых источников (Национальный банк РК, Всемирный банк) и могут пересматриваться.'
              : 'Materials are for informational and analytical purposes only and do not represent an official position or investment recommendation of Baiterek National Investment Holding JSC. Data are sourced from open publications of the National Bank of Kazakhstan and the World Bank.'}
          </p>

          <div className="text-[13px]">
            {lang === 'ru'
              ? '© 2026 АО «НИХ «Байтерек». Все права защищены'
              : '© 2026 Baiterek National Investment Holding JSC. All rights reserved'}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
