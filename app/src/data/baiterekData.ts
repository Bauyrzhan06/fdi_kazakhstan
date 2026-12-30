import type { LocalizedText, ProjectInput, SectorId } from '../types';

export interface BaiterekSubsidiary {
  id: string;
  acronym: string;
  name: LocalizedText;
  role: LocalizedText;
  instruments: LocalizedText;
  color: string;
  url: string;
}

export const BAITEREK_SUBSIDIARIES: Record<string, BaiterekSubsidiary> = {
  DBK: {
    id: 'DBK',
    acronym: 'DBK / БРК',
    name: {
      en: 'Development Bank of Kazakhstan',
      ru: 'Банк Развития Казахстана (БРК)',
    },
    role: {
      en: 'Long-term syndicated & project debt financing for large non-resource industrial, infrastructure, and export-oriented investments.',
      ru: 'Долгосрочное проектное и синдицированное кредитование крупных несырьевых промышленных и инфраструктурных проектов.',
    },
    instruments: {
      en: 'Senior long-term loans (up to 20 yrs), mezzanine debt, interbank financing, export trade finance (projects ≥ $15M).',
      ru: 'Долгосрочные займы (до 20 лет), мезонинное финансирование, экспортные кредиты (проекты от $15 млн).',
    },
    color: '#0B2545',
    url: 'https://www.kdb.kz/',
  },
  QIC: {
    id: 'QIC',
    acronym: 'QIC',
    name: {
      en: 'Qazaqstan Investment Corporation',
      ru: 'Qazaqstan Investment Corporation (QIC)',
    },
    role: {
      en: 'Private equity, venture capital, and direct co-investment fund-of-funds partnering with foreign strategic and institutional investors.',
      ru: 'Фонд фондов прямых и венчурных инвестиций; соинвестирование в акционерный капитал совместно с иностранными партнёрами.',
    },
    instruments: {
      en: 'Direct equity co-investment (up to 49%), PE/VC fund commitments, quasi-equity & convertible instruments.',
      ru: 'Прямое участие в капитале (до 49%), фонды PE/VC, мезонинные и конвертируемые инструменты.',
    },
    color: '#0E7C66',
    url: 'https://qic.kz/',
  },
  ECA: {
    id: 'ECA',
    acronym: 'ECA / ЭКА',
    name: {
      en: 'Export Credit Agency of Kazakhstan',
      ru: 'Экспортно-кредитное агентство Казахстана (ЭКА)',
    },
    role: {
      en: 'National credit insurance & guarantee agency (Kazakhstan’s institutional counterpart to World Bank MIGA for non-resource exporters & foreign investors).',
      ru: 'Национальное агентство страхования и гарантий экспорта (институциональный аналог MIGA Группы ВБ для несырьевого экспорта и инвестиций).',
    },
    instruments: {
      en: 'Export credit insurance, political & commercial risk coverage, pre-export guarantees, MIGA/ECA co-insurance structures.',
      ru: 'Страхование экспортных кредитов, покрытие политических и коммерческих рисков, предэкспортные гарантии, сострахование с MIGA.',
    },
    color: '#C89B3C',
    url: 'https://kazakhexport.kz/',
  },
  AKK: {
    id: 'AKK',
    acronym: 'AKK / АКК',
    name: {
      en: 'Agrarian Credit Corporation & KazAgroFinance',
      ru: 'Аграрная кредитная корпорация и КазАгроФинанс',
    },
    role: {
      en: 'Dedicated agro-industrial financing & equipment leasing platform for deep agricultural processing, food security, and agro-FDI.',
      ru: 'Финансирование АПК и лизинг сельхозтехники для проектов глубокой переработки, продовольственной безопасности и агро-ПИИ.',
    },
    instruments: {
      en: 'Concessional agro-investment loans, agricultural machinery & processing-line leasing, livestock/irrigation capex.',
      ru: 'Льготные инвестиционные займы в АПК, лизинг оборудования и линий переработки, финансирование орошения.',
    },
    color: '#15803D',
    url: 'https://www.agrocredit.kz/',
  },
  DAMU: {
    id: 'DAMU',
    acronym: 'Damu / Даму',
    name: {
      en: 'Damu Entrepreneurship Development Fund',
      ru: 'Фонд развития предпринимательства «Даму»',
    },
    role: {
      en: 'SME credit guarantees, interest-rate subsidies, and localization supplier support around anchor foreign investments.',
      ru: 'Гарантирование кредитов МСБ, субсидирование процентных ставок и развитие пояса локальных поставщиков вокруг иностранных инвесторов.',
    },
    instruments: {
      en: 'Partial credit guarantees (up to 85%), interest-rate subsidies, green SME bond programs.',
      ru: 'Частичные кредитные гарантии (до 85%), субсидирование ставок, программы зелёного финансирования МСБ.',
    },
    color: '#2563EB',
    url: 'https://damu.kz/',
  },
  IDF: {
    id: 'IDF',
    acronym: 'IDF / ФРП',
    name: {
      en: 'Industrial Development Fund',
      ru: 'Фонд развития промышленности (ФРП)',
    },
    role: {
      en: 'Preferential industrial leasing and modernization financing for manufacturing machinery, green transport, and localization.',
      ru: 'Льготный промышленный лизинг оборудования, модернизация обрабатывающих производств и локализация.',
    },
    instruments: {
      en: 'Long-term industrial equipment leasing (3–9% KZT / FX), green mobility & circular economy lines.',
      ru: 'Долгосрочный лизинг промышленного оборудования, линии зелёного транспорта и модернизации.',
    },
    color: '#4F46E5',
    url: 'https://idfrk.kz/',
  },
};

export interface SectorOption {
  id: SectorId;
  label: LocalizedText;
  priorityWeight: number; // Strategic multiplier for Baiterek non-resource mandate
  typicalLeverage: number;
}

export const SECTORS: SectorOption[] = [
  {
    id: 'manufacturing',
    label: { en: 'Non-Resource Manufacturing & Metals Processing', ru: 'Обрабатывающая промышленность и глубокая переработка' },
    priorityWeight: 1.25,
    typicalLeverage: 0.65,
  },
  {
    id: 'agro',
    label: { en: 'Agro-Industrial Complex & Food Processing (FAO Focus)', ru: 'АПК и глубокая переработка сельхозпродукции (фокус FAO)' },
    priorityWeight: 1.2,
    typicalLeverage: 0.7,
  },
  {
    id: 'energy-esg',
    label: { en: 'Green Energy, Renewables & ESG Transition', ru: 'Зелёная энергетика, ВИЭ и ESG-трансформация' },
    priorityWeight: 1.3,
    typicalLeverage: 0.7,
  },
  {
    id: 'infrastructure',
    label: { en: 'Middle Corridor Logistics & Industrial Infrastructure', ru: 'Логистика Срединного коридора и инфраструктура' },
    priorityWeight: 1.2,
    typicalLeverage: 0.75,
  },
  {
    id: 'tech-vc',
    label: { en: 'Deep Tech, Data Centers & Venture Scale-ups', ru: 'Высокие технологии, ЦОДы и венчурные проекты' },
    priorityWeight: 1.15,
    typicalLeverage: 0.35,
  },
  {
    id: 'export-sme',
    label: { en: 'Export-Oriented Mid-Cap / SME Supplier Cluster', ru: 'Экспортоориентированный МСБ и локализация поставщиков' },
    priorityWeight: 1.1,
    typicalLeverage: 0.6,
  },
];

export const KAZ_REGIONS: LocalizedText[] = [
  { en: 'Astana / Akmola Hub', ru: 'Астана / Акмолинский хаб' },
  { en: 'Almaty / Almaty Region', ru: 'Алматы / Алматинская область' },
  { en: 'Shymkent / Turkistan (Agro & Light Ind.)', ru: 'Шымкент / Туркестан (АПК и лёгкая пром.)' },
  { en: 'Karaganda / Pavlodar (Industrial Belt)', ru: 'Караганда / Павлодар (промышленный пояс)' },
  { en: 'Mangystau / Atyrau (Caspian Corridor & Energy)', ru: 'Мангистау / Атырау (Каспийский коридор и энергетика)' },
  { en: 'Kostanay / North KZ (Agro & Machinery)', ru: 'Костанай / СКО (АПК и машиностроение)' },
  { en: 'East KZ / Abai (Critical Minerals & Processing)', ru: 'ВКО / Абай (редкоземы и переработка)' },
];

export interface DealRecommendation {
  leadSubsidiary: BaiterekSubsidiary;
  coSubsidiaries: Array<{
    subsidiary: BaiterekSubsidiary;
    rationale: LocalizedText;
    suggestedAllocationUsdM: number;
  }>;
  structure: {
    foreignEquityUsdM: number;
    baiterekEquityUsdM: number;
    baiterekDebtUsdM: number;
    commercialCoDebtUsdM: number;
    ecaGuaranteeCoverUsdM: number;
  };
  fdiShareOfKazAnnualPct: number;
  strategicScore: number;
  migaRecommended: boolean;
  keyChecklist: LocalizedText[];
}

export function evaluateBaiterekDeal(
  input: ProjectInput,
  kazAvgAnnualFdiUsdM: number,
): DealRecommendation {
  const sectorMeta = SECTORS.find((s) => s.id === input.sector) ?? SECTORS[0];
  const capex = Math.max(1, input.capexUsdM);

  // Determine lead & co-investing subsidiaries
  let leadId = 'DBK';
  if (input.sector === 'agro' && capex < 40) leadId = 'AKK';
  else if (input.sector === 'tech-vc') leadId = 'QIC';
  else if (input.sector === 'export-sme' && capex < 15) leadId = 'DAMU';
  else if (input.sector === 'manufacturing' && capex < 15) leadId = 'IDF';

  const leadSubsidiary = BAITEREK_SUBSIDIARIES[leadId];

  // Capital stack calculation
  const foreignEquityUsdM = Number(((capex * input.foreignEquityPct) / 100).toFixed(1));
  const needsQicEquity =
    input.sector === 'tech-vc' ||
    (capex >= 15 && input.foreignEquityPct < 35) ||
    input.sector === 'energy-esg';
  const baiterekEquityPct =
    input.sector === 'tech-vc' ? 25 : needsQicEquity ? Math.min(20, Math.max(8, 35 - input.foreignEquityPct)) : 0;
  const baiterekEquityUsdM = Number(((capex * baiterekEquityPct) / 100).toFixed(1));

  const remainingDebt = Math.max(0, capex - foreignEquityUsdM - baiterekEquityUsdM);
  const baiterekDebtRatio = capex >= 150 ? 0.55 : 0.72;
  const baiterekDebtUsdM = Number((remainingDebt * baiterekDebtRatio).toFixed(1));
  const commercialCoDebtUsdM = Number((remainingDebt - baiterekDebtUsdM).toFixed(1));

  const ecaGuaranteeCoverUsdM =
    input.exportSharePct >= 25 || input.riskSensitivity !== 'low'
      ? Number(((capex * (input.exportSharePct / 100) * 0.65) + (input.riskSensitivity === 'high' ? foreignEquityUsdM * 0.5 : 0)).toFixed(1))
      : 0;

  const coSubsidiaries: DealRecommendation['coSubsidiaries'] = [];

  if (leadId !== 'QIC' && baiterekEquityUsdM > 0) {
    coSubsidiaries.push({
      subsidiary: BAITEREK_SUBSIDIARIES.QIC,
      rationale: {
        en: 'Co-invests minority equity alongside foreign sponsor to anchor governance and bridge equity gap.',
        ru: 'Миноритарное соинвестирование в капитал совместно с иностранным партнёром для усиления корпоративного управления.',
      },
      suggestedAllocationUsdM: baiterekEquityUsdM,
    });
  }

  if (input.exportSharePct >= 20 || input.riskSensitivity === 'high') {
    coSubsidiaries.push({
      subsidiary: BAITEREK_SUBSIDIARIES.ECA,
      rationale: {
        en: 'Provides export credit insurance and political-risk coverage (structurable alongside World Bank MIGA reinsurance).',
        ru: 'Страхование экспортных контрактов и политических рисков (возможно перестрахование совместно с MIGA Группы ВБ).',
      },
      suggestedAllocationUsdM: Math.max(2, ecaGuaranteeCoverUsdM),
    });
  }

  if (input.sector === 'agro' && leadId !== 'AKK') {
    coSubsidiaries.push({
      subsidiary: BAITEREK_SUBSIDIARIES.AKK,
      rationale: {
        en: 'Supplies concessional raw-material farmer financing and agricultural equipment leasing for upstream supply chain.',
        ru: 'Льготное финансирование поставщиков сельхозсырья и лизинг техники для обеспечения сырьевой базы завода.',
      },
      suggestedAllocationUsdM: Number((capex * 0.15).toFixed(1)),
    });
  }

  if ((input.sector === 'manufacturing' || input.sector === 'infrastructure') && leadId !== 'IDF') {
    coSubsidiaries.push({
      subsidiary: BAITEREK_SUBSIDIARIES.IDF,
      rationale: {
        en: 'Equipment & production-line leasing tranche to reduce upfront FX capital burden.',
        ru: 'Лизинговый транш на закупку технологического оборудования для снижения валютной нагрузки.',
      },
      suggestedAllocationUsdM: Number((capex * 0.18).toFixed(1)),
    });
  }

  if (leadId !== 'DAMU' && capex >= 20) {
    coSubsidiaries.push({
      subsidiary: BAITEREK_SUBSIDIARIES.DAMU,
      rationale: {
        en: 'Guarantees working-capital loans for domestic Kazakhstani SME suppliers servicing the anchor investor.',
        ru: 'Гарантирование оборотных кредитов для пояса локальных казахстанских поставщиков МСБ вокруг якорного инвестора.',
      },
      suggestedAllocationUsdM: Number(Math.min(10, capex * 0.08).toFixed(1)),
    });
  }

  const fdiBaseline = Math.max(1000, kazAvgAnnualFdiUsdM);
  const fdiShareOfKazAnnualPct = Number(((foreignEquityUsdM / fdiBaseline) * 100).toFixed(2));

  // Strategic Alignment Score (0-100)
  let score = 48;
  score += Math.min(18, (input.foreignEquityPct / 50) * 18);
  score += Math.min(14, (input.exportSharePct / 70) * 14);
  score += input.esgAligned ? 10 : 0;
  score += capex >= 30 ? 8 : capex >= 10 ? 5 : 2;
  score = Math.min(99, Math.round(score * (0.85 + (sectorMeta.priorityWeight - 1))));

  const migaRecommended = input.riskSensitivity === 'high' || (capex >= 80 && input.foreignEquityPct >= 30);

  const keyChecklist: LocalizedText[] = [
    {
      en: `Benchmark project FDI inflow ($${foreignEquityUsdM}M) against Kazakhstan's WDI net inflow baseline (BX.KLT.DINV.CD.WD).`,
      ru: `Сверить приток ПИИ по проекту ($${foreignEquityUsdM} млн) с базовым уровнем WDI по Казахстану (BX.KLT.DINV.CD.WD).`,
    },
    {
      en: migaRecommended
        ? 'Initiate joint ECA + World Bank MIGA political risk guarantee pre-screening (refer to MIGA-Issued-Projects dataset).'
        : 'Structure standard ECA export-receivables insurance and currency hedging.',
      ru: migaRecommended
        ? 'Инициировать совместный пре-скрининг политических гарантий ЭКА + MIGA (см. датасет MIGA-Issued-Projects).'
        : 'Структурировать стандартное страхование экспортной выручки через ЭКА и хеджирование валютных рисков.',
    },
    {
      en: input.esgAligned
        ? 'Qualify for Baiterek Green Taxonomy & concessional international DFI (EBRD/ADB/IFC) co-lending tranche.'
        : 'Perform ESG & carbon-intensity screening to unlock green co-financing spreads.',
      ru: input.esgAligned
        ? 'Подтвердить соответствие Зелёной таксономии «Байтерека» для привлечения льготного софинансирования ЕБРР/АБР/IFC.'
        : 'Провести ESG-оценку проекта для доступа к льготным зелёным кредитным линиям.',
    },
    {
      en: 'Integrate single-window Baiterek umbrella term sheet uniting debt, equity, and supplier localization.',
      ru: 'Сформировать единый зонтичный Term Sheet «Байтерека», объединяющий долг, капитал и локализацию поставщиков.',
    },
  ];

  return {
    leadSubsidiary,
    coSubsidiaries: coSubsidiaries.slice(0, 3),
    structure: {
      foreignEquityUsdM,
      baiterekEquityUsdM,
      baiterekDebtUsdM,
      commercialCoDebtUsdM,
      ecaGuaranteeCoverUsdM,
    },
    fdiShareOfKazAnnualPct,
    strategicScore: score,
    migaRecommended,
    keyChecklist,
  };
}
