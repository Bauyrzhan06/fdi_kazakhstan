import type { CountryMeta, RepoItem, WdiIndicator } from '../types';

export const PDF_COLLECTION_DATE = '18.12.2026';

export const COUNTRIES: CountryMeta[] = [
  { iso3: 'KAZ', name: { en: 'Kazakhstan', ru: 'Казахстан' }, group: 'focus', color: '#0E7C66' },
  { iso3: 'UZB', name: { en: 'Uzbekistan', ru: 'Узбекистан' }, group: 'central-asia', color: '#2563EB' },
  { iso3: 'AZE', name: { en: 'Azerbaijan', ru: 'Азербайджан' }, group: 'central-asia', color: '#D97706' },
  { iso3: 'GEO', name: { en: 'Georgia', ru: 'Грузия' }, group: 'central-asia', color: '#7C3AED' },
  { iso3: 'KGZ', name: { en: 'Kyrgyz Republic', ru: 'Кыргызстан' }, group: 'central-asia', color: '#0891B2' },
  { iso3: 'TUR', name: { en: 'Türkiye', ru: 'Турция' }, group: 'peers', color: '#DC2626' },
  { iso3: 'POL', name: { en: 'Poland', ru: 'Польша' }, group: 'peers', color: '#4F46E5' },
  { iso3: 'MYS', name: { en: 'Malaysia', ru: 'Малайзия' }, group: 'peers', color: '#059669' },
  { iso3: 'CHL', name: { en: 'Chile', ru: 'Чили' }, group: 'peers', color: '#EA580C' },
  { iso3: 'ARE', name: { en: 'United Arab Emirates', ru: 'ОАЭ' }, group: 'peers', color: '#C89B3C' },
  { iso3: 'NOR', name: { en: 'Norway', ru: 'Норвегия' }, group: 'peers', color: '#0B2545' },
  { iso3: 'WLD', name: { en: 'World', ru: 'Мир' }, group: 'global', color: '#64748B' },
];

export const COUNTRY_MAP: Record<string, CountryMeta> = Object.fromEntries(
  COUNTRIES.map((c) => [c.iso3, c]),
);

export const WDI_INDICATORS: WdiIndicator[] = [
  // Section 4: 5 Core World Bank FDI Indicators from PDF
  {
    code: 'BX.KLT.DINV.CD.WD',
    isCoreFdi: true,
    format: 'usd',
    portalUrl: 'https://data.worldbank.org/indicator/BX.KLT.DINV.CD.WD',
    name: {
      en: 'Foreign direct investment, net inflows (BoP, current US$)',
      ru: 'ПИИ, чистый приток (платёжный баланс, текущие доллары США)',
    },
    shortName: { en: 'FDI Net Inflows (US$)', ru: 'Чистый приток ПИИ ($)' },
    methodology: {
      en: 'Sum of equity capital, reinvestment of earnings, and other capital (net incurrence of liabilities) under IMF BPM6. Negative values indicate disinvestment or intercompany debt repayments exceeding new inflows.',
      ru: 'Сумма акционерного капитала, реинвестирования доходов и прочего капитала (чистое принятие обязательств) по методике МВФ BPM6. Отрицательные значения означают изъятие капитала или погашение внутрикорпоративного долга.',
    },
    baiterekRelevance: {
      en: 'Primary KPI for Baiterek National Investment Holding to size Kazakhstan’s annual inbound foreign capital pool and benchmark major DBK/QIC industrial projects.',
      ru: 'Ключевой KPI для НУХ «Байтерек» для оценки объёма привлекаемого иностранного капитала и масштабирования крупных проектов БРК и QIC.',
    },
  },
  {
    code: 'BX.KLT.DINV.WD.GD.ZS',
    isCoreFdi: true,
    format: 'percent',
    portalUrl: 'https://data.worldbank.org/indicator/BX.KLT.DINV.WD.GD.ZS',
    name: {
      en: 'Foreign direct investment, net inflows (% of GDP)',
      ru: 'ПИИ, чистый приток (% от ВВП)',
    },
    shortName: { en: 'FDI Inflows (% GDP)', ru: 'Приток ПИИ (% ВВП)' },
    methodology: {
      en: 'Net inflows of foreign investment to acquire a lasting management interest (10%+ voting stock) divided by nominal GDP.',
      ru: 'Чистый приток иностранных инвестиций (доля в капитале ≥10%) в процентах от номинального ВВП страны.',
    },
    baiterekRelevance: {
      en: 'Normalizes FDI across economies of different sizes—vital when comparing Kazakhstan against Uzbekistan, Poland, Malaysia, and Chile.',
      ru: 'Нормализует приток ПИИ для сопоставления Казахстана с Узбекистаном, Польшей, Малайзией и Чили вне зависимости от масштаба экономики.',
    },
  },
  {
    code: 'BM.KLT.DINV.CD.WD',
    isCoreFdi: true,
    format: 'usd',
    portalUrl: 'https://data.worldbank.org/indicator/BM.KLT.DINV.CD.WD',
    name: {
      en: 'Foreign direct investment, net outflows (BoP, current US$)',
      ru: 'ПИИ, чистый отток (платёжный баланс, текущие доллары США)',
    },
    shortName: { en: 'FDI Net Outflows (US$)', ru: 'Чистый отток ПИИ ($)' },
    methodology: {
      en: 'Net outflows of investment from the reporting economy to the rest of the world (net acquisition of financial assets) in current US dollars.',
      ru: 'Чистый отток прямых инвестиций из отчитывающейся экономики за рубеж (чистое приобретение финансовых активов) в текущих долларах США.',
    },
    baiterekRelevance: {
      en: 'Tracks capital internationalization of Kazakhstani corporates and supports Export Credit Agency (ECA) outbound expansion coverage.',
      ru: 'Отслеживает зарубежную экспансию казахстанских компаний и помогает ЭКА Казахстана оценивать спрос на страхование внешних инвестиций.',
    },
  },
  {
    code: 'BM.KLT.DINV.WD.GD.ZS',
    isCoreFdi: true,
    format: 'percent',
    portalUrl: 'https://data.worldbank.org/indicator/BM.KLT.DINV.WD.GD.ZS',
    name: {
      en: 'Foreign direct investment, net outflows (% of GDP)',
      ru: 'ПИИ, чистый отток (% от ВВП)',
    },
    shortName: { en: 'FDI Outflows (% GDP)', ru: 'Отток ПИИ (% ВВП)' },
    methodology: {
      en: 'Outbound direct investment from resident enterprises to foreign affiliates expressed as a percentage of GDP.',
      ru: 'Отток прямых инвестиций от резидентов к зарубежным аффилированным структурам в процентах от ВВП.',
    },
    baiterekRelevance: {
      en: 'Measures whether domestic capital is retaining onshore investment momentum versus deploying abroad.',
      ru: 'Показывает баланс между реинвестированием капитала внутри Казахстана и его размещением на внешних рынках.',
    },
  },
  {
    code: 'BN.KLT.DINV.CD',
    isCoreFdi: true,
    format: 'usd',
    portalUrl: 'https://data.worldbank.org/indicator/BN.KLT.DINV.CD',
    name: {
      en: 'Foreign direct investment, net (BoP, current US$)',
      ru: 'ПИИ, нетто (платёжный баланс, текущие доллары США)',
    },
    shortName: { en: 'FDI Net Balance (US$)', ru: 'ПИИ, нетто ($)' },
    methodology: {
      en: 'Under IMF BPM6 convention: Net FDI = Net Outflows (asset acquisition) minus Net Inflows (liability incurrence). Therefore, a NEGATIVE value means the country is a net recipient of FDI.',
      ru: 'По стандарту МВФ BPM6: ПИИ нетто = Отток (приобретение активов) минус Приток (принятие обязательств). Отрицательное значение означает, что страна является чистым получателем ПИИ.',
    },
    baiterekRelevance: {
      en: 'Crucial Balance-of-Payments indicator for macroeconomic committees; prevents BPM6 sign misinterpretation in executive briefings.',
      ru: 'Критически важный индикатор платёжного баланса для макроэкономических комитетов; исключает ошибки знака BPM6 в отчётах руководству.',
    },
  },
  // Companion Macroeconomic & Governance Indicators (used in Section 3 Repo Analytics)
  {
    code: 'NY.GDP.MKTP.KD.ZG',
    isCoreFdi: false,
    format: 'percent',
    portalUrl: 'https://data.worldbank.org/indicator/NY.GDP.MKTP.KD.ZG',
    name: {
      en: 'GDP growth (annual %)',
      ru: 'Рост ВВП (годовой, %)',
    },
    shortName: { en: 'GDP Growth (%)', ru: 'Рост ВВП (%)' },
    methodology: {
      en: 'Annual percentage growth rate of GDP at market prices based on constant local currency.',
      ru: 'Годовой темп прироста реального ВВП в рыночных ценах в постоянной национальной валюте.',
    },
    baiterekRelevance: {
      en: 'Used in OLS econometric modeling (inspired by nigeria-fdi-economic-growth) to quantify FDI elasticity of GDP growth.',
      ru: 'Используется в OLS-эконометрике для оценки вклада притока ПИИ в темпы экономического роста Казахстана.',
    },
  },
  {
    code: 'GOV_WGI_PV.EST',
    isCoreFdi: false,
    format: 'index',
    portalUrl: 'https://data.worldbank.org/indicator/PV.EST',
    name: {
      en: 'Political Stability and Absence of Violence/Terrorism (WGI Estimate)',
      ru: 'Политическая стабильность и отсутствие насилия (оценка WGI)',
    },
    shortName: { en: 'Political Stability (WGI)', ru: 'Полит. стабильность (WGI)' },
    methodology: {
      en: 'Worldwide Governance Indicators estimate ranging from approx. -2.5 (weak) to +2.5 (strong) governance performance.',
      ru: 'Индекс Worldwide Governance Indicators (WGI) в диапазоне от -2,5 (слабый) до +2,5 (высокий уровень стабильности).',
    },
    baiterekRelevance: {
      en: 'Core explanatory variable in governance-FDI modeling (srougy/fdi-political-stability-analysis) and ECA/MIGA country-risk pricing.',
      ru: 'Ключевой фактор в моделях влияния стабильности на ПИИ и при оценке политических рисков для гарантий ЭКА и MIGA.',
    },
  },
  {
    code: 'FP.CPI.TOTL.ZG',
    isCoreFdi: false,
    format: 'percent',
    portalUrl: 'https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG',
    name: {
      en: 'Inflation, consumer prices (annual %)',
      ru: 'Инфляция, потребительские цены (годовая, %)',
    },
    shortName: { en: 'CPI Inflation (%)', ru: 'Инфляция (%)' },
    methodology: {
      en: 'Annual percentage change in the cost to the average consumer of acquiring a basket of goods and services.',
      ru: 'Годовое процентное изменение индекса потребительских цен (ИПЦ).',
    },
    baiterekRelevance: {
      en: 'Paired with FDI and GDP growth in macro anomaly & outlier detection (Me1rem/Socio-economic-analysis) for cost-of-capital calibration.',
      ru: 'Используется совместно с ПИИ и ВВП для выявления макроэкономических шоков и калибровки стоимости фондирования.',
    },
  },
  {
    code: 'NV.AGR.TOTL.ZS',
    isCoreFdi: false,
    format: 'percent',
    portalUrl: 'https://data.worldbank.org/indicator/NV.AGR.TOTL.ZS',
    name: {
      en: 'Agriculture, forestry, and fishing, value added (% of GDP)',
      ru: 'Сельское, лесное и рыбное хозяйство, добавленная стоимость (% ВВП)',
    },
    shortName: { en: 'Agriculture (% GDP)', ru: 'АПК (% ВВП)' },
    methodology: {
      en: 'ISIC divisions 1–3 value added as a share of GDP.',
      ru: 'Добавленная стоимость агропромышленного, лесного и рыбного секторов в % от ВВП.',
    },
    baiterekRelevance: {
      en: 'Supports FAO-FDI sectoral benchmarking for Agrarian Credit Corporation (AKK) and KazAgroFinance agro-processing attraction.',
      ru: 'Отраслевой ориентир для Аграрной кредитной корпорации (АКК) и «КазАгроФинанс» по привлечению ПИИ в глубокую переработку АПК.',
    },
  },
  {
    code: 'NV.IND.MANF.ZS',
    isCoreFdi: false,
    format: 'percent',
    portalUrl: 'https://data.worldbank.org/indicator/NV.IND.MANF.ZS',
    name: {
      en: 'Manufacturing, value added (% of GDP)',
      ru: 'Обрабатывающая промышленность, добавленная стоимость (% ВВП)',
    },
    shortName: { en: 'Manufacturing (% GDP)', ru: 'Обработка (% ВВП)' },
    methodology: {
      en: 'ISIC divisions 10–33 manufacturing value added as a share of GDP.',
      ru: 'Доля обрабатывающей промышленности в структуре ВВП.',
    },
    baiterekRelevance: {
      en: 'Tracks Kazakhstan’s non-resource industrialization target—the central mandate of DBK and Baiterek’s Investment Order pipeline.',
      ru: 'Отражает прогресс несырьевой индустриализации — ключевой приоритет БРК и «Инвестиционного заказа» НУХ «Байтерек».',
    },
  },
];

export const CORE_FDI_INDICATORS = WDI_INDICATORS.filter((i) => i.isCoreFdi);

// Complete catalog of all 15 GitHub repositories from the attached PDF (Sections 1, 2, 3)
export const REPO_CATALOG: RepoItem[] = [
  // Section 1: World Bank API Tools (7 repos)
  {
    id: 'data360-mcp',
    name: 'worldbank/data360-mcp',
    url: 'https://github.com/worldbank/data360-mcp',
    section: 'api',
    stars: 46,
    official: true,
    badges: ['Official', 'Python', 'MCP'],
    description: {
      en: 'Official World Bank MCP server for the Data360 platform. Enables direct AI-agent search, validation, and extraction of development indicators (including FDI), metadata, and time series.',
      ru: 'Официальный MCP-сервер Всемирного банка для платформы Data360. Позволяет напрямую искать, проверять и выгружать индикаторы развития (включая ПИИ), метаданные и временные ряды.',
    },
    baiterekUseCase: {
      en: 'Connect Baiterek’s internal AI assistants directly to verified World Bank Data360 feeds for automated investment committee memos.',
      ru: 'Подключение внутренних ИИ-ассистентов «Байтерека» напрямую к Data360 для автоматической подготовки справок на Инвесткомитет.',
    },
    snippetKey: 'data360-mcp',
  },
  {
    id: 'wbgapi',
    name: 'tgherzog/wbgapi',
    url: 'https://github.com/tgherzog/wbgapi',
    section: 'api',
    stars: 180,
    badges: ['Python', 'DataFrame', 'Recommended'],
    description: {
      en: 'One of the most convenient and popular Python clients for the World Bank API (authored by a World Bank Data specialist). Supports rapid loading of indicators directly into pandas DataFrames.',
      ru: 'Один из самых удобных и популярных Python-клиентов для работы с World Bank API (разработан специалистом World Bank Data). Поддерживает быструю загрузку индикаторов в DataFrame.',
    },
    baiterekUseCase: {
      en: 'Recommended backbone for Baiterek’s Research & Analytics department ETL pipelines pulling Kazakhstan & peer FDI time series.',
      ru: 'Рекомендуемая основа для Python-конвейеров Департамента аналитики «Байтерека» по регулярной выгрузке рядов ПИИ.',
    },
    snippetKey: 'wbgapi',
  },
  {
    id: 'wbdata',
    name: 'OliverSherouse/wbdata',
    url: 'https://github.com/OliverSherouse/wbdata',
    section: 'api',
    stars: 214,
    badges: ['Python', 'pandas'],
    description: {
      en: 'Mature Python library for accessing World Bank Open Data with seamless pandas integration for macroeconomic time-series analysis.',
      ru: 'Зрелая Python-библиотека для доступа к открытым данным Всемирного банка с удобной интеграцией в pandas для анализа временных рядов.',
    },
    baiterekUseCase: {
      en: 'Ideal for automated quarterly macroeconomic monitoring notebooks tracking FDI inflows vs. regional competitors.',
      ru: 'Удобна для ежеквартальных аналитических ноутбуков мониторинга ПИИ и сопоставления с региональными конкурентами.',
    },
    snippetKey: 'wbdata',
  },
  {
    id: 'world_bank_data',
    name: 'mwouts/world_bank_data',
    url: 'https://github.com/mwouts/world_bank_data',
    section: 'api',
    stars: 145,
    badges: ['Python', 'Lightweight'],
    description: {
      en: 'Lightweight Python wrapper over the World Bank API: retrieve clean tables by countries, regions, and economic indicators in just a few lines of code.',
      ru: 'Лёгкая обёртка над World Bank API для Python: позволяет в пару строк получать таблицы по странам, регионам и экономическим индикаторам.',
    },
    baiterekUseCase: {
      en: 'Fast ad-hoc prototyping for deal officers who need quick country comparison tables in Excel/CSV within minutes.',
      ru: 'Быстрая подготовка таблиц сравнения стран в Excel/CSV для проектных менеджеров и инвестиционных аналитиков.',
    },
    snippetKey: 'world_bank_data',
  },
  {
    id: 'WDI',
    name: 'vincentarelbundock/WDI',
    url: 'https://github.com/vincentarelbundock/WDI',
    section: 'api',
    stars: 252,
    badges: ['R', 'Econometrics'],
    description: {
      en: 'The flagship R package for searching and downloading World Development Indicators directly from the World Bank API.',
      ru: 'Основной R-пакет для поиска и выгрузки показателей World Development Indicators напрямую из API Всемирного банка.',
    },
    baiterekUseCase: {
      en: 'Standard tool for econometricians modeling panel regressions of FDI determinants across CIS and emerging markets.',
      ru: 'Базовый инструмент для эконометристов при построении панельных регрессий детерминант ПИИ по странам СНГ и EM.',
    },
    snippetKey: 'wdi-r',
  },
  {
    id: 'wbstats',
    name: 'gshs-ornl/wbstats',
    url: 'https://github.com/gshs-ornl/wbstats',
    section: 'api',
    stars: 131,
    badges: ['R', 'Caching'],
    description: {
      en: 'Popular alternative R package for programmatic search and extraction of World Bank API statistics with local indicator catalog caching.',
      ru: 'Популярный альтернативный R-пакет для поиска и программной выгрузки статистики World Bank API с поддержкой кэширования каталога индикаторов.',
    },
    baiterekUseCase: {
      en: 'Faster repeated catalog lookups in automated R Markdown / Quarto quarterly reports for Baiterek leadership.',
      ru: 'Ускоренное кэширование справочников для автоматизированных квартальных отчётов в R Markdown / Quarto.',
    },
    snippetKey: 'wbstats-r',
  },
  {
    id: 'openecon-data',
    name: 'hanlulong/openecon-data',
    url: 'https://github.com/hanlulong/openecon-data',
    section: 'api',
    stars: 102,
    badges: ['Python', 'MCP', 'Multi-Source'],
    description: {
      en: 'Aggregator of 330,000+ macroeconomic indicators from World Bank, IMF, FRED, Eurostat, and other sources. Includes an MCP server and web interface.',
      ru: 'Агрегатор более 330 тыс. макроэкономических индикаторов из World Bank, IMF, FRED, Eurostat и других источников. Включает MCP-сервер и веб-интерфейс.',
    },
    baiterekUseCase: {
      en: 'Cross-reference World Bank FDI data with IMF BOP/CDIS and FRED global interest rates for sovereign funding cost analysis.',
      ru: 'Сопоставление ПИИ Всемирного банка со ставками FRED и данными МВФ для оценки стоимости внешнего фондирования БРК.',
    },
    snippetKey: 'data360-mcp',
  },

  {
    id: 'fdi-kazakhstan-nbk',
    name: 'Bauyrzhan06/fdi_kazakhstan',
    url: 'https://github.com/Bauyrzhan06/fdi_kazakhstan',
    section: 'datasets',
    official: false,
    badges: ['NBK + World Bank', 'Python ETL', 'Kazakhstan'],
    description: {
      en: 'Dedicated Kazakhstan FDI data pipeline combining National Bank of Kazakhstan quarterly position, gross/net flows, investor income, 128 countries, 56 OKED sectors, 21 regions, and 203 World Bank economies.',
      ru: 'Специализированный пайплайн данных ПИИ Казахстана: НБРК (позиция, валовые/чистые потоки, доходы, 128 стран, 56 отраслей ОКЭД, 21 регион) и Всемирный банк (203 экономики мира).',
    },
    baiterekUseCase: {
      en: 'Powers the NBK Macro, Investors/Sectors/Regions, and Global 203-Economy modules inside this Baiterek Capital Terminal.',
      ru: 'Обеспечивает работу модулей «НБРК: Позиция и потоки», «Инвесторы и отрасли» и «Мир (203 экономики)» в этом терминале «Байтерека».',
    },
  },
  // Section 2: Ready-to-Use WDI Datasets (2 repos)
  {
    id: 'wdi-sqlite',
    name: 'phiresky/world-development-indicators-sqlite',
    url: 'https://github.com/phiresky/world-development-indicators-sqlite',
    section: 'datasets',
    stars: 157,
    badges: ['Python / SQLite', 'Offline SQL'],
    description: {
      en: 'Scripts and full build of the complete World Development Indicators database in a compact local SQLite database for instant SQL queries without API rate limits.',
      ru: 'Скрипты и сборка полной базы World Development Indicators в компактной локальной базе данных SQLite для быстрых SQL-запросов без обращений к API.',
    },
    baiterekUseCase: {
      en: 'Deploy inside Baiterek’s secure corporate intranet (air-gapped/on-prem BI) for millisecond SQL analytics across 1,400+ WDI series.',
      ru: 'Развёртывание во внутреннем защищённом контуре «Байтерека» для мгновенных SQL-запросов без зависимости от внешнего интернета.',
    },
    snippetKey: 'sqlite',
  },
  {
    id: 'ddf-wdi',
    name: 'open-numbers/ddf--open_numbers--world_development_indicators',
    url: 'https://github.com/open-numbers/ddf--open_numbers--world_development_indicators',
    section: 'datasets',
    stars: 39,
    badges: ['Python / CSV (DDF)', 'BI-Ready'],
    description: {
      en: 'Structured tabular WDI dataset in the open DDF format (used by Gapminder), ideal for direct ingestion into BI dashboards and analytical scripts.',
      ru: 'Структурированный табличный датасет показателей WDI в открытом формате DDF (используется в проекте Gapminder), удобный для загрузки в BI и аналитические скрипты.',
    },
    baiterekUseCase: {
      en: 'Plug clean CSV tables straight into Power BI / Tableau corporate dashboards used by Baiterek portfolio managers.',
      ru: 'Прямая загрузка чистых CSV-таблиц в корпоративные дашборды Power BI / Tableau для мониторинга инвестпортфеля.',
    },
    snippetKey: 'rest-api',
  },

  // Section 3: Analytical FDI Repositories on World Bank Data (6 repos)
  {
    id: 'fao-fdi',
    name: 'ShazMoghaddam/FAO-FDI-Analysis-World-Bank-Open-Data',
    url: 'https://github.com/ShazMoghaddam/FAO-FDI-Analysis-World-Bank-Open-Data',
    section: 'analysis',
    badges: ['Sectoral Analysis', 'Agro / FAO'],
    description: {
      en: 'Cross-country study of foreign direct investment into agriculture, forestry, and fishing across 100+ nations combining World Bank Open Data and FAO statistics.',
      ru: 'Исследование прямых иностранных инвестиций в сельское, лесное и рыбное хозяйство более чем по 100 странам мира на открытых данных Всемирного банка и FAO.',
    },
    baiterekUseCase: {
      en: 'Directly informs Agrarian Credit Corporation (AKK) & KazAgroFinance strategies for attracting foreign capital into Kazakh agro-processing.',
      ru: 'Прямая методология для Аграрной кредитной корпорации (АКК) и «КазАгроФинанс» по привлечению ПИИ в переработку сельхозпродукции.',
    },
  },
  {
    id: 'fdi-local',
    name: 'BruceCronin/FDI_Local',
    url: 'https://github.com/BruceCronin/FDI_Local',
    section: 'analysis',
    badges: ['Python', 'Dataset + Code', 'Network Effects'],
    description: {
      en: 'Datasets and Python implementation analyzing FDI network effects and economic resilience by merging bilateral IMF data with World Bank country indicators.',
      ru: 'Датасеты и Python-реализация для анализа сетевых эффектов ПИИ и экономической устойчивости: объединяет двусторонние данные МВФ и страновые индикаторы Всемирного банка.',
    },
    baiterekUseCase: {
      en: 'Map Kazakhstan’s bilateral investor concentration risk and identify under-tapped source economies for Baiterek roadshows.',
      ru: 'Оценка концентрации стран-доноров ПИИ и поиск новых целевых юрисдикций для инвестиционных роуд-шоу «Байтерека».',
    },
  },
  {
    id: 'socio-economic',
    name: 'Me1rem/Socio-economic-analysis',
    url: 'https://github.com/Me1rem/Socio-economic-analysis',
    section: 'analysis',
    badges: ['Jupyter Notebook', 'wbgapi', 'Outlier Detection'],
    description: {
      en: 'Exploratory analysis of macroeconomic indicators (FDI, GDP, GNI, inflation) with automated wbgapi extraction and statistical outlier detection.',
      ru: 'Исследовательский анализ макроэкономических индикаторов (ПИИ, ВВП, ВНД, инфляция) по странам Африки с автоматической загрузкой через wbgapi и выявлением выбросов.',
    },
    baiterekUseCase: {
      en: 'Template replicated live in our Analytics Lab to detect structural FDI surges and macro shocks in Kazakhstan’s 2000–2025 history.',
      ru: 'Методика реализована в нашей Лаборатории аналитики для выявления аномальных всплесков и шоков ПИИ в Казахстане (2000–2025).',
    },
  },
  {
    id: 'fdi-gdp-ols',
    name: 'Maduagwuna-tech/nigeria-fdi-economic-growth',
    url: 'https://github.com/Maduagwuna-tech/nigeria-fdi-economic-growth',
    section: 'analysis',
    badges: ['Python', 'Econometrics', 'OLS'],
    description: {
      en: 'OLS regression analysis of the relationship between FDI inflows and GDP growth (1990–2024 case study) built on World Bank statistics.',
      ru: 'Регрессионный OLS-анализ взаимосвязи притока ПИИ и роста ВВП (на примере Нигерии за 1990–2024 гг.) на базе статистики Всемирного банка.',
    },
    baiterekUseCase: {
      en: 'Adapted live in our Econometrics Lab to quantify Kazakhstan’s FDI-to-GDP growth multiplier for policy impact justification.',
      ru: 'Адаптировано в нашем OLS-модуле для расчёта мультипликатора влияния ПИИ на рост ВВП Казахстана.',
    },
  },
  {
    id: 'fdi-political-stability',
    name: 'srougy/fdi-political-stability-analysis',
    url: 'https://github.com/srougy/fdi-political-stability-analysis',
    section: 'analysis',
    badges: ['Jupyter Notebook', 'ML + OLS', 'Governance'],
    description: {
      en: 'Econometric and ML analysis (OLS regression & gradient boosting) measuring the impact of political stability on FDI volumes using World Bank data.',
      ru: 'Эконометрический и ML-анализ (OLS-регрессия и градиентный бустинг) влияния политической стабильности на объёмы ПИИ по данным Всемирного банка.',
    },
    baiterekUseCase: {
      en: 'Benchmarks Kazakhstan’s WGI Political Stability premium vs. regional peers to support investor pitches and sovereign risk narratives.',
      ru: 'Сравнение индекса политической стабильности WGI Казахстана с конкурентами для презентаций международным инвесторам.',
    },
  },
  {
    id: 'miga-projects',
    name: 'Omar-Elsaeed/MIGA-Issued-Projects',
    url: 'https://github.com/Omar-Elsaeed/MIGA-Issued-Projects',
    section: 'analysis',
    badges: ['MIGA / World Bank Group', 'Risk Insurance'],
    description: {
      en: 'Dataset of projects backed by MIGA (Multilateral Investment Guarantee Agency, World Bank Group), providing political risk insurance for FDI.',
      ru: 'Данные по выданным проектам MIGA (Многостороннего агентства по гарантиям инвестиций в составе Группы Всемирного банка), страхующего политические риски для ПИИ.',
    },
    baiterekUseCase: {
      en: 'Strategic benchmark for Export Credit Agency of Kazakhstan (ECA) to structure co-guarantees and MIGA reinsurance for mega-projects.',
      ru: 'Ориентир для Экспортно-кредитного агентства Казахстана (ЭКА) по структурированию политических гарантий и перестрахованию с MIGA.',
    },
  },
];
