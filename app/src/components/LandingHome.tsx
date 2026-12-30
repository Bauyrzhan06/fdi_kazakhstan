import React from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Building2,
  Code2,
  Globe2,
  Landmark,
  Layers,
} from 'lucide-react';
import type { Lang, NavTab, NbkDataset } from '../types';
import { REPO_CATALOG } from '../data/catalog';

interface LandingHomeProps {
  lang: Lang;
  nbk: NbkDataset;
  onNavigate: (tab: NavTab) => void;
}

export const LandingHome: React.FC<LandingHomeProps> = ({ lang, nbk, onNavigate }) => {
  const lastPosIdx = nbk.pos.dates.length - 1;
  const lastPosDate = nbk.pos.dates[lastPosIdx].split('-');
  const posDateStr = `${lastPosDate[2]}.${lastPosDate[1]}.${lastPosDate[0]}`;
  const stockB = ((nbk.pos.in[lastPosIdx] ?? 0) / 1000).toFixed(1);

  const lastFlowIdx = nbk.flows.years.length - 1;
  const lastYear = nbk.flows.years[lastFlowIdx];
  const grossB = ((nbk.flows.y.gross_in[lastFlowIdx] ?? 0) / 1000).toFixed(1);
  const incomeB = ((nbk.income.y.in[lastFlowIdx] ?? 0) / 1000).toFixed(1);
  const econCount = nbk.world.econ.length;

  const fmtNum = (val: string) => (lang === 'ru' ? val.replace('.', ',') : val);

  const tiles: Array<{
    id: NavTab;
    icon: React.ReactNode;
    title: { en: string; ru: string };
    tags: { en: string[]; ru: string[] };
  }> = [
    {
      id: 'nbk-macro',
      icon: <Layers className="w-5 h-5" />,
      title: { en: 'Stock, Flows & Income', ru: 'Позиция, потоки и доходы' },
      tags: {
        en: ['Position', 'Equity & Debt', 'Dividends'],
        ru: ['Позиция', 'Капитал и займы', 'Дивиденды'],
      },
    },
    {
      id: 'investors',
      icon: <Building2 className="w-5 h-5" />,
      title: { en: 'Investors & Sectors', ru: 'Инвесторы и отрасли' },
      tags: {
        en: ['128 Countries', 'OKED Sectors', '21 Regions'],
        ru: ['128 стран', 'Отрасли ОКЭД', 'Регионы РК'],
      },
    },
    {
      id: 'dashboard',
      icon: <BarChart3 className="w-5 h-5" />,
      title: { en: 'Country Benchmarks', ru: 'Сравнение стран (WDI)' },
      tags: {
        en: ['Central Asia', 'Peers', 'Live WB API'],
        ru: ['Центральная Азия', 'ЕАЭС', 'Live WB API'],
      },
    },
    {
      id: 'world',
      icon: <Globe2 className="w-5 h-5" />,
      title: { en: 'Global FDI (203)', ru: 'ПИИ в мире (203)' },
      tags: {
        en: ['Top Investors', 'Recipients', '7 Regions'],
        ru: ['Топ инвесторов', 'Получатели', 'Регионы'],
      },
    },
    {
      id: 'baiterek',
      icon: <Landmark className="w-5 h-5" />,
      title: { en: 'Baiterek Deal Tool', ru: 'Сделки «Байтерека»' },
      tags: {
        en: ['DBK · QIC · ECA', 'Capital Stack', 'IC Memo'],
        ru: ['БРК · QIC · ЭКА', 'Структура', 'Справка'],
      },
    },
    {
      id: 'analytics',
      icon: <Activity className="w-5 h-5" />,
      title: { en: 'Econometrics & ML Lab', ru: 'Эконометрика и ML' },
      tags: {
        en: ['OLS GDP', 'WGI Stability', 'FAO & MIGA'],
        ru: ['OLS ВВП', 'WGI стабильность', 'FAO и MIGA'],
      },
    },
    {
      id: 'repos',
      icon: <BookOpen className="w-5 h-5" />,
      title: { en: 'World Bank GitHub Hub', ru: 'Репозитории GitHub ВБ' },
      tags: {
        en: [`${REPO_CATALOG.length} Repos`, 'Data360 MCP', 'Python & R'],
        ru: [`${REPO_CATALOG.length} проектов`, 'Data360 MCP', 'Python и R'],
      },
    },
    {
      id: 'workbench',
      icon: <Code2 className="w-5 h-5" />,
      title: { en: 'API, Code & WDI Codes', ru: 'API, код и коды WDI' },
      tags: {
        en: ['wbgapi / SQLite', 'Live Runner', '5 FDI Codes'],
        ru: ['wbgapi / SQLite', 'Живой API', 'Коды WDI'],
      },
    },
  ];

  const steps = [
    {
      title: { en: 'Position (Stock)', ru: 'Позиция' },
      body: {
        en: 'Accumulated volume of direct investment as of a reporting date—total foreign capital invested in Kazakhstan and by Kazakhstan abroad.',
        ru: 'Накопленный объём инвестиций на определённую дату. Сколько всего вложено иностранцами в Казахстан и Казахстаном за границу.',
      },
    },
    {
      title: { en: 'Flows (Gross & Net)', ru: 'Потоки' },
      body: {
        en: 'Transactions during a period: new equity capital, reinvested earnings, and intercompany loans from parent firms net of repayments.',
        ru: 'Операции за период: новые вложения в капитал, реинвестированная прибыль и займы от материнских компаний за вычетом погашений.',
      },
    },
    {
      title: { en: 'Investor Income', ru: 'Доходы' },
      body: {
        en: 'What foreign investors earned during the period: distributed dividends, reinvested earnings, and interest on intercompany debt.',
        ru: 'Что инвесторы заработали за период: дивиденды, реинвестированная прибыль и проценты по внутрикорпоративным займам.',
      },
    },
  ];

  return (
    <div>
      {/* Exact Landing Hero with official Baiterek Building Photo */}
      <section className="b-hero b-hero--landing">
        <h1 className="text-[clamp(28px,3.3vw,46px)] leading-[1.12] font-extrabold max-w-[38ch] mx-auto tracking-[-0.02em]">
          {lang === 'ru' ? (
            <>
              Прямые иностранные <em className="not-italic text-[#cca25e]">инвестиции</em> в Казахстан
              <span className="block mt-2 text-[0.48em] font-normal text-white/90">
                (приток, инвесторы, отрасли, сравнение с миром и инструменты «Байтерек»)
              </span>
            </>
          ) : (
            <>
              Foreign Direct <em className="not-italic text-[#cca25e]">Investment</em> in Kazakhstan
              <span className="block mt-2 text-[0.48em] font-normal text-white/90">
                (inflows, investors, sectors, global benchmarks, World Bank GitHub tools &amp; Baiterek advisory)
              </span>
            </>
          )}
        </h1>

        <div className="flex flex-wrap justify-center gap-2 mt-4">
          <span className="b-hero__badge">
            {lang === 'ru'
              ? 'Национальный банк РК · данные 2005–2026'
              : 'National Bank of Kazakhstan · 2005–2026'}
          </span>
          <span className="b-hero__badge">
            {lang === 'ru'
              ? 'Всемирный банк WDI / Data360 · 1992–2025'
              : 'World Bank WDI / Data360 · 1992–2025'}
          </span>
          <span className="b-hero__badge">
            {lang === 'ru'
              ? `${REPO_CATALOG.length} репозиториев GitHub по ПИИ`
              : `${REPO_CATALOG.length} World Bank FDI GitHub Repos`}
          </span>
        </div>
      </section>

      {/* Floating 4-Stat Summary Panel */}
      <div className="b-stat-panel" role="list">
        <div className="b-stat" role="listitem">
          <b>{fmtNum(stockB)}</b>
          <span>
            {lang === 'ru'
              ? `млрд $ ПИИ в Казахстане на ${posDateStr}`
              : `$B accumulated FDI stock (${posDateStr})`}
          </span>
        </div>
        <div className="b-stat" role="listitem">
          <b>{fmtNum(grossB)}</b>
          <span>
            {lang === 'ru'
              ? `млрд $ валовый приток ${lastYear}`
              : `$B gross FDI inflows (${lastYear})`}
          </span>
        </div>
        <div className="b-stat" role="listitem">
          <b>{fmtNum(incomeB)}</b>
          <span>
            {lang === 'ru'
              ? `млрд $ доходы инвесторов ${lastYear}`
              : `$B investor income (${lastYear})`}
          </span>
        </div>
        <div className="b-stat" role="listitem">
          <b>{econCount}+</b>
          <span>
            {lang === 'ru'
              ? `экономик мира · ${REPO_CATALOG.length} GitHub репо`
              : `world economies · ${REPO_CATALOG.length} GitHub repos`}
          </span>
        </div>
      </div>

      {/* Section: What You Can Explore (4x2 Baiterek Tile Grid) */}
      <section className="pt-8">
        <div className="flex items-center justify-between gap-4 flex-wrap mb-4">
          <h2 className="text-[clamp(22px,2.2vw,28px)] font-bold tracking-[-0.015em] text-[#2b2b2b]">
            {lang === 'ru' ? 'Что можно изучить' : 'Explore Analytical Modules'}
          </h2>
          <a
            href="#disclaimer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)] hover:shadow-[0_12px_28px_rgba(6,60,30,0.12)] font-semibold text-sm text-[#00803d] transition"
          >
            {lang === 'ru' ? 'Дисклеймер' : 'Disclaimer'} <span>→</span>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tiles.map((tile) => (
            <button
              key={tile.id}
              onClick={() => onNavigate(tile.id)}
              className="b-tile cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <div className="b-tile__ico">{tile.icon}</div>
                <h3 className="text-[16px] font-bold leading-snug text-[#2b2b2b] group-hover:text-[#00803d] transition">
                  {tile.title[lang]}
                </h3>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {tile.tags[lang].map((tag) => (
                  <span key={tag} className="b-tag">
                    {tag}
                  </span>
                ))}
              </div>
              <span className="mt-auto pt-3.5 text-[13.5px] font-bold text-[#00803d] inline-flex items-center gap-1.5">
                {lang === 'ru' ? 'Открыть' : 'Open'}
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Section: How to Read the Data (3 Numbered Green-Circle Steps) */}
      <section className="pt-8">
        <div className="mb-4">
          <h2 className="text-[clamp(22px,2.2vw,28px)] font-bold tracking-[-0.015em] text-[#2b2b2b]">
            {lang === 'ru' ? 'Как читать данные' : 'How to Read FDI Statistics'}
          </h2>
          <p className="text-sm text-[#6b706c] mt-1">
            {lang === 'ru'
              ? 'Три вида показателей отвечают на разные вопросы. Их нельзя складывать друг с другом.'
              : 'Three statistical lenses answer different questions and should not be summed together.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {steps.map((s, idx) => (
            <div key={idx} className="b-step">
              <div className="b-step__num">{idx + 1}</div>
              <h3 className="text-[17px] font-bold text-[#2b2b2b] mb-1.5">{s.title[lang]}</h3>
              <p className="text-[14px] text-[#6b706c] leading-relaxed">{s.body[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section: Official Disclaimer (exact structure from FDI-Kazakhstan/site/index.html) */}
      <section id="disclaimer" className="pt-8 scroll-mt-24">
        <h2 className="text-[clamp(22px,2.2vw,28px)] font-bold tracking-[-0.015em] text-[#2b2b2b] mb-3">
          {lang === 'ru' ? 'Дисклеймер' : 'Disclaimer & Methodology Notes'}
        </h2>
        <ul className="bg-white rounded-[24px] p-6 shadow-[0_2px_14px_rgba(0,0,0,0.05)] space-y-2.5 text-[14px] leading-relaxed text-[#6b706c]">
          <li>
            <b className="text-[#2b2b2b]">
              {lang === 'ru' ? 'Характер материалов. ' : 'Informational purpose. '}
            </b>
            {lang === 'ru'
              ? 'Сайт носит информационно-аналитический характер. Материалы не являются официальной позицией АО «НИХ «Байтерек» и его дочерних организаций, официальной статистикой, офертой или рекомендацией к принятию коммерческих, инвестиционных или иных решений.'
              : 'This portal is for informational and analytical purposes only. Materials do not constitute an official position of Baiterek National Investment Holding JSC or its subsidiaries, official statistics, an offer, or binding investment advice.'}
          </li>
          <li>
            <b className="text-[#2b2b2b]">
              {lang === 'ru' ? 'Данные. ' : 'Data sources. '}
            </b>
            {lang === 'ru'
              ? 'Используются открытые данные Национального банка РК (статистика прямых инвестиций по направлению вложения) и Всемирного банка (World Development Indicators / Data360). Последние кварталы предварительные; источники регулярно пересматривают данные.'
              : 'Uses open data from the National Bank of Kazakhstan (directional-principle FDI statistics) and the World Bank (World Development Indicators / WGI / Data360). Recent quarters are preliminary and subject to revision.'}
          </li>
          <li>
            <b className="text-[#2b2b2b]">
              {lang === 'ru' ? 'Расхождения. ' : 'Methodological differences. '}
            </b>
            {lang === 'ru'
              ? 'Национальный банк публикует данные по направлению вложения, Всемирный банк — по принципу активов и обязательств (РПБ6). Данные по странам учитывают непосредственного, а не конечного инвестора: значительная часть вложений проходит через Нидерланды, Люксембург и другие транзитные юрисдикции.'
              : 'NBK reports on the directional principle (including gross inflows), while World Bank WDI follows the IMF BPM6 asset/liability principle. Country breakdowns reflect immediate rather than ultimate investors, including transit financial hubs such as the Netherlands and Luxembourg.'}
          </li>
          <li>
            <b className="text-[#2b2b2b]">
              {lang === 'ru' ? 'Цитирование. ' : 'Attribution. '}
            </b>
            {lang === 'ru'
              ? 'При использовании материалов указывайте источники данных: Национальный банк РК и Всемирный банк.'
              : 'When citing figures, please credit the primary sources: National Bank of the Republic of Kazakhstan and the World Bank.'}
          </li>
        </ul>
      </section>
    </div>
  );
};
