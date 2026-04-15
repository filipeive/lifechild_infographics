export type Locale = 'pt' | 'en';
export type ThemeMode = 'light' | 'dark';
export type ExportFormat = 'pdf' | 'png' | 'jpg';
export type MetricIcon = 'malnutrition' | 'stunting' | 'overweight' | 'severe';

export interface LocalizedText {
  pt: string;
  en: string;
}

export interface MetricValue {
  number: number;
  percentage: number;
}

export interface MetricSeries {
  id: string;
  label: LocalizedText;
  color: string;
  icon: MetricIcon;
  start: MetricValue;
  end?: MetricValue;
}

export interface SchoolSection {
  id: string;
  name: string;
  totalStudents: number;
  metrics: MetricSeries[];
}

export interface ComparisonSeries {
  name: LocalizedText;
  start: number;
  end?: number;
  color: string;
}

export interface YearSection {
  id: string;
  label: string;
  sectionLabel: LocalizedText;
  schools: SchoolSection[];
  combinedSchoolName?: string;
  combinedMetrics?: MetricSeries[];
  comparisonTitle: LocalizedText;
  comparisonShowEnd: boolean;
  comparisonSeries: ComparisonSeries[];
}

export interface ImpactStat {
  value: string;
  unit?: LocalizedText;
  label: LocalizedText;
  color: string;
}

export interface ImpactSummary {
  eyebrow: LocalizedText;
  value: string;
  description: LocalizedText;
  footnote: LocalizedText;
  stats: ImpactStat[];
}

export interface GlobalStat {
  value: string;
  label: LocalizedText;
  source: string;
  color: string;
}

export interface DashboardCopy {
  orgTag: string;
  reportLabel: LocalizedText;
  reportRange: string;
  verifiedLine: LocalizedText;
  nutritionTitle: LocalizedText;
  location: LocalizedText;
  heroEyebrow: LocalizedText;
  heroTitle: LocalizedText;
  heroDescription: LocalizedText;
  dataBySchool: LocalizedText;
  combinedSection: LocalizedText;
  globalContext: LocalizedText;
  globalScale: LocalizedText;
  sources: LocalizedText;
  sourceLine: LocalizedText;
  footerContext: LocalizedText;
  totalInSchool: LocalizedText;
  students: LocalizedText;
  children: LocalizedText;
  start: LocalizedText;
  end: LocalizedText;
  comparative: LocalizedText;
  exportLabel: LocalizedText;
  controlsTitle: LocalizedText;
  editorTitle: LocalizedText;
  editorHint: LocalizedText;
  applyChanges: LocalizedText;
  resetChanges: LocalizedText;
  languageLabel: LocalizedText;
  themeLabel: LocalizedText;
  countryLabel: LocalizedText;
  yearLabel: LocalizedText;
  exportFormatLabel: LocalizedText;
}

export interface CountryDashboard {
  id: string;
  countryName: LocalizedText;
  programName: string;
  copy: DashboardCopy;
  impact: ImpactSummary;
  years: YearSection[];
  globalStats: GlobalStat[];
}

const sharedGlobalStats: GlobalStat[] = [
  {
    value: '149M',
    label: {
      pt: 'crianças com menos de 5 anos sofrem défices de crescimento globalmente',
      en: 'children under 5 suffer growth deficits globally',
    },
    source: 'UNICEF/WHO/World Bank 2025',
    color: '#F5C518',
  },
  {
    value: '340M',
    label: {
      pt: 'crianças sofrem de fome oculta',
      en: 'children suffer from hidden hunger',
    },
    source: 'UNICEF/WHO 2025',
    color: '#E84B3C',
  },
  {
    value: '42%',
    label: {
      pt: 'das crianças na África Oriental e Austral vivem em risco nutricional',
      en: 'of children in Eastern and Southern Africa face nutrition risk',
    },
    source: 'WHO Regional Estimates',
    color: '#4A90D9',
  },
  {
    value: '40%+',
    label: {
      pt: 'da população na África Subsariana vive com menos de $1,90 por dia',
      en: 'of the population in Sub-Saharan Africa lives on less than $1.90 a day',
    },
    source: 'UN & World Bank',
    color: '#FF6B4A',
  },
];

const baseCopy: DashboardCopy = {
  orgTag: 'life child',
  reportLabel: { pt: 'Relatório', en: 'Report' },
  reportRange: '2025 - 2026',
  verifiedLine: { pt: 'Dados verificados · Life Child', en: 'Verified data · Life Child' },
  nutritionTitle: { pt: 'Nutrição Infantil', en: 'Child Nutrition' },
  location: { pt: 'Quelimane · Moçambique', en: 'Quelimane · Mozambique' },
  heroEyebrow: { pt: 'Níveis e Tendências', en: 'Levels and Trends' },
  heroTitle: { pt: 'Malnutrição Infantil', en: 'Child Malnutrition' },
  heroDescription: {
    pt: 'Sistema de visualização para programas nutricionais da Life Child por país, escola e ano.',
    en: 'Visualization system for Life Child nutrition programs by country, school, and year.',
  },
  dataBySchool: { pt: 'Dados por Escola', en: 'Data by School' },
  combinedSection: { pt: 'Visão Combinada', en: 'Combined View' },
  globalContext: { pt: 'Contexto Global', en: 'Global Context' },
  globalScale: { pt: 'Malnutrição Infantil · Escala Global', en: 'Child Malnutrition · Global Scale' },
  sources: { pt: 'Fontes de Dados', en: 'Data Sources' },
  sourceLine: {
    pt: 'Life Child · UNICEF/WHO/World Bank Joint Malnutrition Estimates',
    en: 'Life Child · UNICEF/WHO/World Bank Joint Malnutrition Estimates',
  },
  footerContext: { pt: 'Programa nutricional · 2025–2026', en: 'Nutrition program · 2025–2026' },
  totalInSchool: { pt: 'Total na escola', en: 'Total in school' },
  students: { pt: 'alunos', en: 'students' },
  children: { pt: 'crianças', en: 'children' },
  start: { pt: 'Início', en: 'Start' },
  end: { pt: 'Final', en: 'End' },
  comparative: { pt: 'Comparativo', en: 'Comparative' },
  exportLabel: { pt: 'Exportar', en: 'Export' },
  controlsTitle: { pt: 'Controlo do Dashboard', en: 'Dashboard Controls' },
  editorTitle: { pt: 'Editor do País', en: 'Country Editor' },
  editorHint: {
    pt: 'Edite este JSON para adaptar o infográfico a outro país, programa ou estrutura de dados.',
    en: 'Edit this JSON to adapt the infographic to another country, program, or data structure.',
  },
  applyChanges: { pt: 'Aplicar JSON', en: 'Apply JSON' },
  resetChanges: { pt: 'Repor', en: 'Reset' },
  languageLabel: { pt: 'Idioma', en: 'Language' },
  themeLabel: { pt: 'Tema', en: 'Theme' },
  countryLabel: { pt: 'País', en: 'Country' },
  yearLabel: { pt: 'Ano', en: 'Year' },
  exportFormatLabel: { pt: 'Formato', en: 'Format' },
};

export const dashboards: CountryDashboard[] = [
  {
    id: 'mozambique',
    countryName: { pt: 'Moçambique', en: 'Mozambique' },
    programName: 'Life Child Nutrition Program',
    copy: baseCopy,
    impact: {
      eyebrow: { pt: 'Impacto 2025 · Ambas as Escolas', en: '2025 Impact · Both Schools' },
      value: '42%',
      description: { pt: 'redução na malnutrição moderada', en: 'reduction in moderate malnutrition' },
      footnote: {
        pt: 'De 24 para 13 crianças · 10.17% para 5.88%',
        en: 'From 24 to 13 children · 10.17% to 5.88%',
      },
      stats: [
        {
          value: '340',
          unit: { pt: 'alunos', en: 'students' },
          label: { pt: 'monitorados em 2025', en: 'monitored in 2025' },
          color: '#FF6B4A',
        },
        {
          value: '2',
          unit: { pt: 'escolas', en: 'schools' },
          label: { pt: 'abrangidas pelo programa', en: 'covered by the program' },
          color: '#4A90D9',
        },
        {
          value: '0',
          unit: { pt: 'casos', en: 'cases' },
          label: { pt: 'de malnutrição severa em 2025', en: 'of severe malnutrition in 2025' },
          color: '#22c55e',
        },
        {
          value: '2',
          unit: { pt: 'anos', en: 'years' },
          label: { pt: 'de série histórica', en: 'of tracked history' },
          color: '#F5C518',
        },
      ],
    },
    years: [
      {
        id: '2025',
        label: '2025',
        sectionLabel: { pt: 'Dados por Escola', en: 'Data by School' },
        schools: [
          {
            id: 'peace-2025',
            name: 'Peace School',
            totalStudents: 256,
            metrics: [
              {
                id: 'moderate-malnutrition',
                label: { pt: 'Malnutrição Moderada', en: 'Moderate Malnutrition' },
                color: '#FF6B4A',
                icon: 'malnutrition',
                start: { number: 23, percentage: 8.98 },
                end: { number: 12, percentage: 4.69 },
              },
            ],
          },
          {
            id: 'okalawo-2025',
            name: 'Escola Okalawo',
            totalStudents: 84,
            metrics: [
              {
                id: 'moderate-malnutrition',
                label: { pt: 'Malnutrição Moderada', en: 'Moderate Malnutrition' },
                color: '#4A90D9',
                icon: 'malnutrition',
                start: { number: 1, percentage: 1.19 },
                end: { number: 1, percentage: 1.19 },
              },
            ],
          },
        ],
        combinedSchoolName: 'Peace + Okalawo',
        combinedMetrics: [
          {
            id: 'combined-malnutrition',
            label: { pt: 'Malnutrição Moderada Combinada', en: 'Combined Moderate Malnutrition' },
            color: '#22c55e',
            icon: 'malnutrition',
            start: { number: 24, percentage: 10.17 },
            end: { number: 13, percentage: 5.88 },
          },
        ],
        comparisonTitle: {
          pt: 'Comparativo 2025 - Malnutrição Moderada (%)',
          en: '2025 Comparison - Moderate Malnutrition (%)',
        },
        comparisonShowEnd: true,
        comparisonSeries: [
          {
            name: { pt: 'Peace School', en: 'Peace School' },
            start: 8.98,
            end: 4.69,
            color: '#FF6B4A',
          },
          {
            name: { pt: 'Escola Okalawo', en: 'Okalawo School' },
            start: 1.19,
            end: 1.19,
            color: '#4A90D9',
          },
          {
            name: { pt: 'Combinado', en: 'Combined' },
            start: 10.17,
            end: 5.88,
            color: '#22c55e',
          },
        ],
      },
      {
        id: '2026',
        label: '2026',
        sectionLabel: { pt: 'Início de Ano', en: 'Start of Year' },
        schools: [
          {
            id: 'peace-2026',
            name: 'Peace School',
            totalStudents: 259,
            metrics: [
              {
                id: 'stunting',
                label: { pt: 'Stunting (Baixo Peso)', en: 'Stunting' },
                color: '#F5C518',
                icon: 'stunting',
                start: { number: 12, percentage: 4.63 },
              },
              {
                id: 'moderate-malnutrition',
                label: { pt: 'Malnutrição Moderada', en: 'Moderate Malnutrition' },
                color: '#FF6B4A',
                icon: 'malnutrition',
                start: { number: 17, percentage: 6.56 },
              },
              {
                id: 'severe-malnutrition',
                label: { pt: 'Malnutrição Severa', en: 'Severe Malnutrition' },
                color: '#E84B3C',
                icon: 'severe',
                start: { number: 6, percentage: 2.32 },
              },
            ],
          },
          {
            id: 'okalawo-2026',
            name: 'Escola Okalawo',
            totalStudents: 102,
            metrics: [
              {
                id: 'stunting',
                label: { pt: 'Stunting (Baixo Peso)', en: 'Stunting' },
                color: '#F5C518',
                icon: 'stunting',
                start: { number: 9, percentage: 8.82 },
              },
              {
                id: 'overweight',
                label: { pt: 'Excesso de Peso', en: 'Overweight' },
                color: '#4A90D9',
                icon: 'overweight',
                start: { number: 4, percentage: 3.92 },
              },
            ],
          },
        ],
        comparisonTitle: {
          pt: '2026 - Início de Ano · Todos os Indicadores (%)',
          en: '2026 - Start of Year · All Indicators (%)',
        },
        comparisonShowEnd: false,
        comparisonSeries: [
          {
            name: { pt: 'Stunting · Peace', en: 'Stunting · Peace' },
            start: 4.63,
            color: '#F5C518',
          },
          {
            name: { pt: 'Malnutrição · Peace', en: 'Malnutrition · Peace' },
            start: 6.56,
            color: '#FF6B4A',
          },
          {
            name: { pt: 'Severa · Peace', en: 'Severe · Peace' },
            start: 2.32,
            color: '#E84B3C',
          },
          {
            name: { pt: 'Stunting · Okalawo', en: 'Stunting · Okalawo' },
            start: 8.82,
            color: '#F5C518',
          },
          {
            name: { pt: 'Peso · Okalawo', en: 'Overweight · Okalawo' },
            start: 3.92,
            color: '#4A90D9',
          },
        ],
      },
    ],
    globalStats: sharedGlobalStats,
  },
  {
    id: 'template',
    countryName: { pt: 'Novo País', en: 'New Country' },
    programName: 'Life Child Nutrition Template',
    copy: {
      ...baseCopy,
      location: { pt: 'Cidade · País', en: 'City · Country' },
      heroDescription: {
        pt: 'Template pronto para criar um novo infográfico por país.',
        en: 'Template ready to create a new infographic by country.',
      },
      footerContext: { pt: 'Template editável', en: 'Editable template' },
    },
    impact: {
      eyebrow: { pt: 'Impacto Principal', en: 'Main Impact' },
      value: '00%',
      description: { pt: 'defina a principal mudança', en: 'define the main change' },
      footnote: { pt: 'Substitua os números no editor JSON', en: 'Replace these figures in the JSON editor' },
      stats: [
        {
          value: '000',
          unit: { pt: 'alunos', en: 'students' },
          label: { pt: 'abrangidos pelo programa', en: 'covered by the program' },
          color: '#FF6B4A',
        },
        {
          value: '0',
          unit: { pt: 'escolas', en: 'schools' },
          label: { pt: 'incluídas na amostra', en: 'included in the sample' },
          color: '#4A90D9',
        },
      ],
    },
    years: [
      {
        id: '2026',
        label: '2026',
        sectionLabel: { pt: 'Dados Base', en: 'Base Data' },
        schools: [
          {
            id: 'school-a',
            name: 'School A',
            totalStudents: 0,
            metrics: [
              {
                id: 'metric-a',
                label: { pt: 'Indicador A', en: 'Indicator A' },
                color: '#FF6B4A',
                icon: 'malnutrition',
                start: { number: 0, percentage: 0 },
                end: { number: 0, percentage: 0 },
              },
            ],
          },
        ],
        combinedSchoolName: 'Combined',
        combinedMetrics: [
          {
            id: 'metric-total',
            label: { pt: 'Indicador Combinado', en: 'Combined Indicator' },
            color: '#22c55e',
            icon: 'malnutrition',
            start: { number: 0, percentage: 0 },
            end: { number: 0, percentage: 0 },
          },
        ],
        comparisonTitle: { pt: 'Comparativo do Indicador', en: 'Indicator Comparison' },
        comparisonShowEnd: true,
        comparisonSeries: [
          {
            name: { pt: 'School A', en: 'School A' },
            start: 0,
            end: 0,
            color: '#FF6B4A',
          },
        ],
      },
    ],
    globalStats: sharedGlobalStats,
  },
];

export const ROUTE_PATHS = {
  HOME: '/',
} as const;

export const getLocalizedText = (text: LocalizedText, locale: Locale) => text[locale];
