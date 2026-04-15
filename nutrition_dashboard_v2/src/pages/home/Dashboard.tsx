import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Globe, Loader2, Moon, Sun } from 'lucide-react';
import NutritionCard from '@/components/NutritionCard';
import ComparisonChart from '@/components/ComparisonChart';
import GlobalContext from '@/components/GlobalContext';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CountryDashboard,
  ExportFormat,
  Locale,
  LocalizedText,
  MetricIcon,
  ReportType,
  ThemeMode,
  dashboards as initialDashboards,
  getLocalizedText,
  globalStats,
  reportTypeLabels,
  quarterLabels,
} from '@/lib/index';

const cloneDashboardList = (value: CountryDashboard[]) =>
  JSON.parse(JSON.stringify(value)) as CountryDashboard[];

const MalnutritionIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8zm0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4z" />
  </svg>
);

const StuntingIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M7 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm10 0a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM7 9c2.67 0 5.46.89 6.35 2.56A6.94 6.94 0 0 0 10 17v5H4v-5c0-1.84-.69-3.52-1.82-4.79C3.45 10.48 5.12 9 7 9zm10 0c1.88 0 3.55 1.48 4.82 3.21A7 7 0 0 0 20 17v5h-6v-5c0-1.95-.65-3.75-1.75-5.2C13.24 10.15 15.33 9 17 9z" />
  </svg>
);

const OverweightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2a5 5 0 1 1 0 10A5 5 0 0 1 12 2zm0 12c5.33 0 9 2.01 9 4.5V21H3v-2.5C3 16.01 6.67 14 12 14z" />
  </svg>
);

const SevereIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2 1 21h22L12 2zm1 14h-2v2h2v-2zm0-6h-2v4h2V10z" />
  </svg>
);

const iconMap: Record<MetricIcon, React.ReactNode> = {
  malnutrition: <MalnutritionIcon />,
  stunting: <StuntingIcon />,
  overweight: <OverweightIcon />,
  severe: <SevereIcon />,
};

const languageOptions: { value: Locale; label: Record<Locale, string> }[] = [
  { value: 'pt', label: { pt: 'Português', en: 'Portuguese' } },
  { value: 'en', label: { pt: 'Inglês', en: 'English' } },
];

const themeOptions: { value: ThemeMode; label: Record<Locale, string> }[] = [
  { value: 'dark', label: { pt: 'Escuro', en: 'Dark' } },
  { value: 'light', label: { pt: 'Claro', en: 'Light' } },
];

const exportOptions: { value: ExportFormat; label: string }[] = [
  { value: 'pdf', label: 'PDF' },
  { value: 'png', label: 'PNG' },
  { value: 'jpg', label: 'JPG' },
];

const DotGridBg: React.FC = () => (
  <div
    className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.035] dark:opacity-[0.035] light:opacity-[0.1]"
    aria-hidden
  >
    <svg width="100%" height="100%">
      <defs>
        <pattern id="dots" x="0" y="0" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.5" fill="currentColor" className="text-foreground" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
  </div>
);

const logoSrc = `${import.meta.env.BASE_URL}lifechild-logo.png`;
const COMPARE_VIEW_ID = 'compare-years';
const EXPORT_SERVICE_URL = 'http://127.0.0.1:4318';

const ImpactBanner: React.FC<{ dashboard: CountryDashboard; lang: Locale }> = ({ dashboard, lang }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.97 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay: 0.1, duration: 0.7 }}
    className="rounded-2xl p-6 md:p-8 relative overflow-hidden"
    style={{
      background: 'linear-gradient(135deg, rgba(255,107,74,0.18) 0%, rgba(255,107,74,0.06) 60%, rgba(34,197,94,0.10) 100%)',
      border: '1px solid rgba(255,107,74,0.30)',
    }}
  >
    <DotGridBg />
    <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-6 md:gap-12">
      <div className="flex-shrink-0">
        <p className="editorial-kicker text-xs mb-1">
          {getLocalizedText(dashboard.impact.eyebrow, lang)}
        </p>
        <div className="flex items-baseline gap-3">
          <span className="text-7xl md:text-8xl font-black leading-none" style={{ color: '#22c55e', fontFamily: 'Montserrat, sans-serif' }}>
            {dashboard.impact.value}
          </span>
          <span className="readable-copy text-base font-semibold leading-tight max-w-[180px]">
            {getLocalizedText(dashboard.impact.description, lang)}
          </span>
        </div>
        <p className="editorial-note text-xs mt-2">
          {getLocalizedText(dashboard.impact.footnote, lang)}
        </p>
      </div>

      <div className="hidden md:block w-px self-stretch bg-foreground/10" />

      <div className="grid grid-cols-2 gap-4 flex-1">
        {dashboard.impact.stats.map((stat) => (
          <div key={`${stat.value}-${stat.color}`} className="flex flex-col">
            <span className="text-2xl font-black leading-none" style={{ color: stat.color, fontFamily: 'Montserrat, sans-serif' }}>
              {stat.value}
              {stat.unit ? (
                <span className="text-base font-semibold"> {getLocalizedText(stat.unit, lang)}</span>
              ) : null}
            </span>
            <span className="readable-label text-xs mt-1">{getLocalizedText(stat.label, lang)}</span>
          </div>
        ))}
      </div>
    </div>
  </motion.div>
);

const buildYearSummaryMetric = (year: CountryDashboard['years'][number]) => {
  if (year.combinedMetrics?.[0]) {
    return year.combinedMetrics[0];
  }

  return year.schools[0]?.metrics[0];
};

const totalStudentsForYear = (year: CountryDashboard['years'][number]) =>
  year.schools.reduce((sum, school) => sum + school.totalStudents, 0);

const compareLabel: LocalizedText = {
  pt: 'Comparar Anos',
  en: 'Compare Years',
};

const getUrlConfig = () => {
  if (typeof window === 'undefined') {
    return {
      exportMode: false,
      country: null as string | null,
      view: null as string | null,
      lang: null as Locale | null,
      theme: null as ThemeMode | null,
      format: null as ExportFormat | null,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const lang = params.get('lang');
  const theme = params.get('theme');
  const format = params.get('format');

  return {
    exportMode: params.get('exportMode') === '1',
    country: params.get('country'),
    view: params.get('view'),
    lang: lang === 'pt' || lang === 'en' ? lang : null,
    theme: theme === 'light' || theme === 'dark' ? theme : null,
    format: format === 'pdf' || format === 'png' || format === 'jpg' ? format : null,
  };
};

const Dashboard: React.FC = () => {
  const originalDashboards = useRef<CountryDashboard[]>(cloneDashboardList(initialDashboards));
  const urlConfig = useMemo(() => getUrlConfig(), []);
  const [catalog, setCatalog] = useState<CountryDashboard[]>(cloneDashboardList(initialDashboards));
  const [selectedCountryId, setSelectedCountryId] = useState(urlConfig.country ?? initialDashboards[0]?.id ?? 'mozambique');
  const [activeView, setActiveView] = useState(urlConfig.view ?? initialDashboards[0]?.years[0]?.id ?? '2025');
  const [lang, setLang] = useState<Locale>((urlConfig.lang ?? 'pt') as Locale);
  const [theme, setTheme] = useState<ThemeMode>((urlConfig.theme ?? 'dark') as ThemeMode);
  const [format, setFormat] = useState<ExportFormat>((urlConfig.format ?? 'pdf') as ExportFormat);
  const [isExporting, setIsExporting] = useState(false);
  const [editorStatus, setEditorStatus] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const selectedDashboard = useMemo(
    () => catalog.find((item) => item.id === selectedCountryId) ?? catalog[0],
    [catalog, selectedCountryId],
  );

  const isComparisonView = activeView === COMPARE_VIEW_ID;
  const hasMultipleYears = selectedDashboard.years.length > 1;

  const selectedYear = useMemo(() => {
    if (isComparisonView) {
      return selectedDashboard?.years[0];
    }

    return selectedDashboard?.years.find((item) => item.id === activeView) ?? selectedDashboard?.years[0];
  }, [selectedDashboard, activeView, isComparisonView]);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (!selectedDashboard) {
      return;
    }

    if (isComparisonView && !hasMultipleYears) {
      setActiveView(selectedDashboard.years[0]?.id ?? '');
      return;
    }

    if (!isComparisonView && !selectedDashboard.years.some((item) => item.id === activeView)) {
      setActiveView(selectedDashboard.years[0]?.id ?? '');
    }
  }, [selectedDashboard, activeView, isComparisonView, hasMultipleYears]);

  if (!selectedDashboard || !selectedYear) {
    return null;
  }

  const copy = selectedDashboard.copy;
  // ── Layout flags ────────────────────────────────────────────────────────────
  // singleSchoolCampus flag wins when set; otherwise fall back to school count
  const isSingleSchool =
    selectedYear.singleSchoolCampus === true || selectedYear.schools.length <= 1;
  const hasMultipleSchools = !isSingleSchool;
  const showCombinedSection = hasMultipleSchools && Boolean(selectedYear.combinedMetrics?.length);
  const combinedMetrics = selectedYear.combinedMetrics ?? [];
  const showComparisonChart =
    selectedYear.comparisonSeries.length > 1 ||
    (selectedYear.comparisonShowEnd &&
      selectedYear.comparisonSeries.some((series) => typeof series.end === 'number'));
  const yearSelectValue = isComparisonView ? COMPARE_VIEW_ID : selectedYear.id;

  // ── Global stats source ─────────────────────────────────────────────────────
  const activeGlobalStats = selectedDashboard.globalStatsOverride ?? globalStats;
  const t = {
    children: getLocalizedText(copy.children, lang),
    start: getLocalizedText(copy.start, lang),
    end: getLocalizedText(copy.end, lang),
    totalInSchool: getLocalizedText(copy.totalInSchool, lang),
    alunos: getLocalizedText(copy.students, lang),
    comparative: getLocalizedText(copy.comparative, lang),
    globalContext: getLocalizedText(copy.globalContext, lang),
    globalScale: getLocalizedText(copy.globalScale, lang),
  };

  const updateSelectedDashboard = (updater: (dashboard: CountryDashboard) => CountryDashboard) => {
    setCatalog((current) =>
      current.map((item) => (item.id === selectedDashboard.id ? updater(item) : item)),
    );
    setEditorStatus(lang === 'pt' ? 'Alterações aplicadas.' : 'Changes applied.');
  };

  const updateCurrentYear = (updater: (year: CountryDashboard['years'][number]) => CountryDashboard['years'][number]) => {
    updateSelectedDashboard((dashboard) => ({
      ...dashboard,
      years: dashboard.years.map((year) => (year.id === selectedYear.id ? updater(year) : year)),
    }));
  };

  const resetJsonChanges = () => {
    const original =
      originalDashboards.current.find((item) => item.id === selectedDashboard.id) ??
      originalDashboards.current[0];

    if (!original) {
      return;
    }

    const restored = cloneDashboardList([original])[0];
    setCatalog((current) =>
      current.map((item) => (item.id === selectedDashboard.id ? restored : item)),
    );
    setSelectedCountryId(restored.id);
    setEditorStatus(lang === 'pt' ? 'Dados repostos.' : 'Data restored.');
    setExportError(null);
  };

  const exportDashboard = async () => {
    setIsExporting(true);
    setEditorStatus(null);
    setExportError(null);

    try {
      const response = await fetch(`${EXPORT_SERVICE_URL}/export`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          country: selectedDashboard.id,
          view: isComparisonView ? COMPARE_VIEW_ID : selectedYear.id,
          lang,
          theme,
          format,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || 'Export service failed.');
      }

      if (payload.downloadUrl) {
        window.open(payload.downloadUrl, '_blank', 'noopener,noreferrer');
      }

      setEditorStatus(
        lang === 'pt'
          ? `Ficheiro ${format.toUpperCase()} gerado: ${payload.fileName}`
          : `${format.toUpperCase()} file generated: ${payload.fileName}`,
      );
    } catch (error) {
      console.error('Export failed:', error);
      setEditorStatus(null);
      setExportError(
        lang === 'pt'
          ? `Falha ao gerar o ficheiro. Confirma se o serviço local está ativo com "npm run export:server". ${error instanceof Error ? error.message : ''}`.trim()
          : `Failed to generate the file. Make sure the local service is running with "npm run export:server". ${error instanceof Error ? error.message : ''}`.trim(),
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div
      className="min-h-screen relative transition-colors duration-300"
      style={{ background: 'var(--background)', fontFamily: 'Montserrat, sans-serif' }}
    >
      <DotGridBg />

      <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className={`grid gap-6 items-start ${urlConfig.exportMode ? 'grid-cols-1' : 'xl:grid-cols-[320px_minmax(0,1fr)]'}`}>
          {!urlConfig.exportMode ? (
          <aside className="xl:sticky xl:top-6 rounded-3xl border border-border/60 panel-surface backdrop-blur-md p-5 shadow-[0_20px_80px_rgba(0,0,0,0.18)]">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <p className="readable-eyebrow text-[10px] font-mono uppercase tracking-[0.25em]">
                  {copy.orgTag}
                </p>
                <h2 className="text-lg font-black text-foreground">
                  {getLocalizedText(copy.controlsTitle, lang)}
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setLang((prev) => (prev === 'pt' ? 'en' : 'pt'))}
                  className="p-2 rounded-full bg-background border border-border hover:bg-primary/10 transition-colors text-foreground"
                  aria-label="Toggle language"
                >
                  <Globe size={16} />
                </button>
                <button
                  onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                  className="p-2 rounded-full bg-background border border-border hover:bg-primary/10 transition-colors text-foreground"
                  aria-label="Toggle theme"
                >
                  {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="readable-label text-xs font-semibold mb-2">{getLocalizedText(copy.countryLabel, lang)}</p>
                <Select value={selectedCountryId} onValueChange={setSelectedCountryId}>
                  <SelectTrigger className="panel-field">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {catalog.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {getLocalizedText(item.countryName, lang)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <p className="readable-label text-xs font-semibold mb-2">{getLocalizedText(copy.yearLabel, lang)}</p>
                <Select value={yearSelectValue} onValueChange={setActiveView}>
                  <SelectTrigger className="panel-field">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedDashboard.years.map((year) => (
                      <SelectItem key={year.id} value={year.id}>
                        {year.label}
                      </SelectItem>
                    ))}
                    {hasMultipleYears ? (
                      <SelectItem value={COMPARE_VIEW_ID}>
                        {getLocalizedText(compareLabel, lang)}
                      </SelectItem>
                    ) : null}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="readable-label text-xs font-semibold mb-2">
                    {getLocalizedText(copy.languageLabel, lang)}
                  </p>
                  <Select value={lang} onValueChange={(value) => setLang(value as Locale)}>
                    <SelectTrigger className="panel-field">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {languageOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label[lang]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <p className="readable-label text-xs font-semibold mb-2">{getLocalizedText(copy.themeLabel, lang)}</p>
                  <Select value={theme} onValueChange={(value) => setTheme(value as ThemeMode)}>
                    <SelectTrigger className="panel-field">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {themeOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label[lang]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <p className="readable-label text-xs font-semibold mb-2">
                  {getLocalizedText(copy.exportFormatLabel, lang)}
                </p>
                <Select value={format} onValueChange={(value) => setFormat(value as ExportFormat)}>
                  <SelectTrigger className="panel-field">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {exportOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <button
                onClick={exportDashboard}
                disabled={isExporting}
                className="w-full h-11 rounded-xl bg-primary text-primary-foreground font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                {getLocalizedText(copy.exportLabel, lang)} {format.toUpperCase()}
              </button>
            </div>

              <div className="mt-6 pt-5 border-t border-border/60">
              <div className="flex items-center justify-between gap-3 mb-3">
                <h3 className="text-sm font-bold text-foreground">
                  {getLocalizedText(copy.editorTitle, lang)}
                </h3>
                <span className="readable-meta text-[10px] font-mono uppercase tracking-[0.2em]">FORM</span>
              </div>

              <p className="readable-copy text-xs mb-3">
                {lang === 'pt'
                  ? 'Preencha os campos abaixo para adaptar o infográfico sem editar JSON.'
                  : 'Fill in the fields below to adapt the infographic without editing JSON.'}
              </p>

              <Input
                value={selectedDashboard.programName}
                onChange={(event) =>
                  updateSelectedDashboard((dashboard) => ({
                    ...dashboard,
                    programName: event.target.value,
                  }))
                }
                className="mb-3 bg-background/70 text-sm"
              />

              <div className="space-y-4 max-h-[780px] overflow-y-auto pr-1">
                <div className="rounded-2xl border border-border/60 bg-background/50 p-3 space-y-3">
                  <p className="text-xs font-bold text-foreground/70 uppercase tracking-widest">
                    {lang === 'pt' ? 'Identidade' : 'Identity'}
                  </p>
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">Country PT</p>
                    <Input
                      value={selectedDashboard.countryName.pt}
                      onChange={(event) =>
                        updateSelectedDashboard((dashboard) => ({
                          ...dashboard,
                          countryName: { ...dashboard.countryName, pt: event.target.value },
                        }))
                      }
                      className="bg-background/70"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">Country EN</p>
                    <Input
                      value={selectedDashboard.countryName.en}
                      onChange={(event) =>
                        updateSelectedDashboard((dashboard) => ({
                          ...dashboard,
                          countryName: { ...dashboard.countryName, en: event.target.value },
                        }))
                      }
                      className="bg-background/70"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">Location PT</p>
                    <Input
                      value={selectedDashboard.copy.location.pt}
                      onChange={(event) =>
                        updateSelectedDashboard((dashboard) => ({
                          ...dashboard,
                          copy: {
                            ...dashboard.copy,
                            location: { ...dashboard.copy.location, pt: event.target.value },
                          },
                        }))
                      }
                      className="bg-background/70"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">Location EN</p>
                    <Input
                      value={selectedDashboard.copy.location.en}
                      onChange={(event) =>
                        updateSelectedDashboard((dashboard) => ({
                          ...dashboard,
                          copy: {
                            ...dashboard.copy,
                            location: { ...dashboard.copy.location, en: event.target.value },
                          },
                        }))
                      }
                      className="bg-background/70"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">{lang === 'pt' ? 'Descrição PT' : 'Description PT'}</p>
                    <Textarea
                      value={selectedDashboard.copy.heroDescription.pt}
                      onChange={(event) =>
                        updateSelectedDashboard((dashboard) => ({
                          ...dashboard,
                          copy: {
                            ...dashboard.copy,
                            heroDescription: { ...dashboard.copy.heroDescription, pt: event.target.value },
                          },
                        }))
                      }
                      className="min-h-[90px] bg-background/70"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">{lang === 'pt' ? 'Descrição EN' : 'Description EN'}</p>
                    <Textarea
                      value={selectedDashboard.copy.heroDescription.en}
                      onChange={(event) =>
                        updateSelectedDashboard((dashboard) => ({
                          ...dashboard,
                          copy: {
                            ...dashboard.copy,
                            heroDescription: { ...dashboard.copy.heroDescription, en: event.target.value },
                          },
                        }))
                      }
                      className="min-h-[90px] bg-background/70"
                    />
                  </div>
                </div>

                <div className="rounded-2xl border border-border/60 bg-background/50 p-3 space-y-3">
                  <p className="text-xs font-bold text-foreground/70 uppercase tracking-widest">
                    {lang === 'pt' ? 'Impacto' : 'Impact'}
                  </p>
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">{lang === 'pt' ? 'Valor principal' : 'Main value'}</p>
                    <Input
                      value={selectedDashboard.impact.value}
                      onChange={(event) =>
                        updateSelectedDashboard((dashboard) => ({
                          ...dashboard,
                          impact: { ...dashboard.impact, value: event.target.value },
                        }))
                      }
                      className="bg-background/70"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">Impact PT</p>
                    <Input
                      value={selectedDashboard.impact.description.pt}
                      onChange={(event) =>
                        updateSelectedDashboard((dashboard) => ({
                          ...dashboard,
                          impact: {
                            ...dashboard.impact,
                            description: { ...dashboard.impact.description, pt: event.target.value },
                          },
                        }))
                      }
                      className="bg-background/70"
                    />
                  </div>
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">Impact EN</p>
                    <Input
                      value={selectedDashboard.impact.description.en}
                      onChange={(event) =>
                        updateSelectedDashboard((dashboard) => ({
                          ...dashboard,
                          impact: {
                            ...dashboard.impact,
                            description: { ...dashboard.impact.description, en: event.target.value },
                          },
                        }))
                      }
                      className="bg-background/70"
                    />
                  </div>
                </div>

                {/* ── Year editor section ─────────────────────────────── */}
                <div className="rounded-2xl border border-border/60 bg-background/50 p-3 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-foreground/70 uppercase tracking-widest">
                      {lang === 'pt' ? 'Ano atual' : 'Current year'} · {selectedYear.label}
                    </p>
                    {/* single-school badge */}
                    {(selectedYear.singleSchoolCampus === true || selectedYear.schools.length <= 1) && (
                      <span className="text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full"
                        style={{ background: 'rgba(245,197,24,0.15)', color: '#F5C518' }}>
                        {lang === 'pt' ? '1 escola' : '1 school'}
                      </span>
                    )}
                  </div>

                  {/* Report type */}
                  <div>
                    <p className="text-xs text-foreground/55 mb-1">
                      {lang === 'pt' ? 'Tipo de relatório' : 'Report type'}
                    </p>
                    <Select
                      value={selectedYear.reportType ?? 'annual'}
                      onValueChange={(value) =>
                        updateCurrentYear((year) => ({ ...year, reportType: value as ReportType }))
                      }
                    >
                      <SelectTrigger className="panel-field">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(['annual', 'quarterly', 'midyear'] as ReportType[]).map((rt) => (
                          <SelectItem key={rt} value={rt}>
                            {getLocalizedText(reportTypeLabels[rt], lang)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Quarter picker — only when quarterly */}
                  {selectedYear.reportType === 'quarterly' && (
                    <div>
                      <p className="text-xs text-foreground/55 mb-1">
                        {lang === 'pt' ? 'Trimestre' : 'Quarter'}
                      </p>
                      <Select
                        value={String(selectedYear.quarter ?? 1)}
                        onValueChange={(value) =>
                          updateCurrentYear((year) => ({ ...year, quarter: Number(value) as 1 | 2 | 3 | 4 }))
                        }
                      >
                        <SelectTrigger className="panel-field">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {([1, 2, 3, 4] as const).map((q) => (
                            <SelectItem key={q} value={String(q)}>
                              {getLocalizedText(quarterLabels[q], lang)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Single-school-campus toggle */}
                  <div className="flex items-center justify-between rounded-xl bg-background/40 px-3 py-2.5">
                    <div>
                      <p className="text-xs font-semibold text-foreground/80">
                        {lang === 'pt' ? 'Campus com 1 escola' : 'Single-school campus'}
                      </p>
                      <p className="text-[10px] text-foreground/40 mt-0.5">
                        {lang === 'pt'
                          ? 'Força layout de 1 coluna e oculta Visão Combinada'
                          : 'Forces 1-column layout and hides Combined View'}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(selectedYear.singleSchoolCampus)}
                      onClick={() =>
                        updateCurrentYear((year) => ({
                          ...year,
                          singleSchoolCampus: !year.singleSchoolCampus,
                        }))
                      }
                      className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0 ml-3"
                      style={{
                        background: selectedYear.singleSchoolCampus
                          ? '#F5C518'
                          : 'color-mix(in srgb, var(--foreground), transparent 85%)',
                      }}
                    >
                      <span
                        className="inline-block h-4 w-4 rounded-full bg-white shadow transition-transform"
                        style={{
                          transform: selectedYear.singleSchoolCampus ? 'translateX(24px)' : 'translateX(4px)',
                        }}
                      />
                    </button>
                  </div>

                  {/* Schools */}
                  {selectedYear.schools.map((school) => (
                    <div key={school.id} className="rounded-xl border border-border/50 p-3 space-y-3">
                      <div>
                        <p className="text-xs text-foreground/55 mb-1">{lang === 'pt' ? 'Nome da escola' : 'School name'}</p>
                        <Input
                          value={school.name}
                          onChange={(event) =>
                            updateCurrentYear((year) => ({
                              ...year,
                              schools: year.schools.map((item) =>
                                item.id === school.id ? { ...item, name: event.target.value } : item,
                              ),
                            }))
                          }
                          className="bg-background/70"
                        />
                      </div>
                      <div>
                        <p className="text-xs text-foreground/55 mb-1">{lang === 'pt' ? 'Total de alunos' : 'Total students'}</p>
                        <Input
                          type="number"
                          value={school.totalStudents}
                          onChange={(event) =>
                            updateCurrentYear((year) => ({
                              ...year,
                              schools: year.schools.map((item) =>
                                item.id === school.id ? { ...item, totalStudents: Number(event.target.value || 0) } : item,
                              ),
                            }))
                          }
                          className="bg-background/70"
                        />
                      </div>
                      {school.metrics.map((metric) => (
                        <div key={metric.id} className="grid grid-cols-2 gap-3 rounded-xl bg-background/40 p-3">
                          <div className="col-span-2">
                            <p className="text-xs font-semibold text-foreground/65">{getLocalizedText(metric.label, lang)}</p>
                          </div>
                          <div>
                            <p className="text-xs text-foreground/55 mb-1">Start %</p>
                            <Input
                              type="number"
                              step="0.01"
                              value={metric.start.percentage}
                              onChange={(event) =>
                                updateCurrentYear((year) => ({
                                  ...year,
                                  schools: year.schools.map((item) =>
                                    item.id === school.id
                                      ? {
                                          ...item,
                                          metrics: item.metrics.map((entry) =>
                                            entry.id === metric.id
                                              ? {
                                                  ...entry,
                                                  start: { ...entry.start, percentage: Number(event.target.value || 0) },
                                                }
                                              : entry,
                                          ),
                                        }
                                      : item,
                                  ),
                                }))
                              }
                              className="bg-background/70"
                            />
                          </div>
                          <div>
                            <p className="text-xs text-foreground/55 mb-1">Start n</p>
                            <Input
                              type="number"
                              value={metric.start.number}
                              onChange={(event) =>
                                updateCurrentYear((year) => ({
                                  ...year,
                                  schools: year.schools.map((item) =>
                                    item.id === school.id
                                      ? {
                                          ...item,
                                          metrics: item.metrics.map((entry) =>
                                            entry.id === metric.id
                                              ? {
                                                  ...entry,
                                                  start: { ...entry.start, number: Number(event.target.value || 0) },
                                                }
                                              : entry,
                                          ),
                                        }
                                      : item,
                                  ),
                                }))
                              }
                              className="bg-background/70"
                            />
                          </div>
                          {metric.end ? (
                            <>
                              <div>
                                <p className="text-xs text-foreground/55 mb-1">End %</p>
                                <Input
                                  type="number"
                                  step="0.01"
                                  value={metric.end.percentage}
                                  onChange={(event) =>
                                    updateCurrentYear((year) => ({
                                      ...year,
                                      schools: year.schools.map((item) =>
                                        item.id === school.id
                                          ? {
                                              ...item,
                                              metrics: item.metrics.map((entry) =>
                                                entry.id === metric.id && entry.end
                                                  ? {
                                                      ...entry,
                                                      end: { ...entry.end, percentage: Number(event.target.value || 0) },
                                                    }
                                                  : entry,
                                              ),
                                            }
                                          : item,
                                      ),
                                    }))
                                  }
                                  className="bg-background/70"
                                />
                              </div>
                              <div>
                                <p className="text-xs text-foreground/55 mb-1">End n</p>
                                <Input
                                  type="number"
                                  value={metric.end.number}
                                  onChange={(event) =>
                                    updateCurrentYear((year) => ({
                                      ...year,
                                      schools: year.schools.map((item) =>
                                        item.id === school.id
                                          ? {
                                              ...item,
                                              metrics: item.metrics.map((entry) =>
                                                entry.id === metric.id && entry.end
                                                  ? {
                                                      ...entry,
                                                      end: { ...entry.end, number: Number(event.target.value || 0) },
                                                    }
                                                  : entry,
                                              ),
                                            }
                                          : item,
                                      ),
                                    }))
                                  }
                                  className="bg-background/70"
                                />
                              </div>
                            </>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                {editorStatus ? <p className="text-xs text-green-500">{editorStatus}</p> : null}
                {exportError ? <p className="text-xs text-red-500">{exportError}</p> : null}

                <div className="grid grid-cols-1 gap-3">
                  <button
                    onClick={resetJsonChanges}
                    className="h-10 rounded-xl border border-border bg-background/70 text-foreground text-sm font-bold"
                  >
                    {getLocalizedText(copy.resetChanges, lang)}
                  </button>
                </div>
              </div>
            </div>
          </aside>
          ) : null}

          <div
            ref={dashboardRef}
            data-export-root="true"
            data-export-ready="true"
            className="relative rounded-[32px] border border-border/60 bg-background/90 overflow-hidden shadow-[0_24px_120px_rgba(0,0,0,0.18)]"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,107,74,0.10),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(74,144,217,0.10),transparent_32%)]" />
            <div className="relative z-10 px-4 sm:px-6 lg:px-10 py-8 pb-20">
              <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8"
              >
                <div className="flex items-center gap-4">
                  <img src={logoSrc} alt="LifeChild logo" className="h-14 w-auto object-contain" />
                  <div>
                    <p className="editorial-kicker text-[10px]">
                      {copy.orgTag}
                    </p>
                    <h1 className="editorial-title text-2xl md:text-3xl">
                      {getLocalizedText(copy.nutritionTitle, lang)}
                    </h1>
                    <p className="readable-label text-xs mt-1">
                      {getLocalizedText(copy.location, lang)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="editorial-kicker text-[10px]">
                    {getLocalizedText(copy.reportLabel, lang)}
                  </p>
                  <p className="text-primary font-bold text-sm">{copy.reportRange}</p>
                  <p className="editorial-note text-[10px]">
                    {getLocalizedText(copy.verifiedLine, lang)}
                  </p>
                </div>
              </motion.header>

              <div className="w-full h-px editorial-rule mb-8" />

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.05, duration: 0.5 }}
                className="mb-6"
              >
                <p className="editorial-kicker text-xs mb-2">
                  {getLocalizedText(copy.heroEyebrow, lang)}
                </p>
                <h2 className="editorial-title text-3xl md:text-5xl max-w-3xl">
                  {getLocalizedText(copy.heroTitle, lang)}
                </h2>
                <p className="editorial-subtitle text-sm md:text-base mt-3 max-w-2xl">
                  {getLocalizedText(copy.heroDescription, lang)}
                </p>
              </motion.div>

              <ImpactBanner dashboard={selectedDashboard} lang={lang} />

              <div className="flex gap-2 mt-10 mb-6 flex-wrap">
                {selectedDashboard.years.map((year) => {
                  const rtLabel = getLocalizedText(reportTypeLabels[year.reportType ?? 'annual'], lang);
                  const qLabel = year.reportType === 'quarterly' && year.quarter
                    ? ` · ${getLocalizedText(quarterLabels[year.quarter], lang)}`
                    : '';
                  const isSingle = year.singleSchoolCampus === true || year.schools.length <= 1;
                  return (
                    <button
                      key={year.id}
                      onClick={() => setActiveView(year.id)}
                      className="px-5 py-2 rounded-full text-sm font-bold transition-all duration-200 flex items-center gap-2"
                      style={{
                        background: activeView === year.id ? 'var(--primary)' : 'color-mix(in srgb, var(--foreground), transparent 93%)',
                        color: activeView === year.id ? 'var(--primary-foreground)' : 'color-mix(in srgb, var(--foreground), transparent 45%)',
                        border: activeView === year.id ? 'none' : '1px solid color-mix(in srgb, var(--foreground), transparent 88%)',
                      }}
                    >
                      {year.label}
                      {/* report-type badge */}
                      <span
                        className="hidden md:inline text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded-full"
                        style={{
                          background: activeView === year.id ? 'rgba(255,255,255,0.18)' : 'color-mix(in srgb, var(--foreground), transparent 88%)',
                          color: activeView === year.id ? 'rgba(255,255,255,0.85)' : 'color-mix(in srgb, var(--foreground), transparent 40%)',
                        }}
                      >
                        {rtLabel}{qLabel}
                      </span>
                      {/* single-school badge */}
                      {isSingle && (
                        <span
                          className="hidden md:inline text-[9px] font-mono uppercase tracking-widest px-1.5 py-0.5 rounded-full"
                          style={{
                            background: activeView === year.id ? 'rgba(255,200,80,0.25)' : 'rgba(245,197,24,0.12)',
                            color: activeView === year.id ? '#F5C518' : '#F5C518aa',
                          }}
                        >
                          {lang === 'pt' ? '1 escola' : '1 school'}
                        </span>
                      )}
                    </button>
                  );
                })}
                {hasMultipleYears ? (
                  <button
                    onClick={() => setActiveView(COMPARE_VIEW_ID)}
                    className="px-5 py-2 rounded-full text-sm font-bold transition-all duration-200"
                    style={{
                      background: isComparisonView ? 'var(--primary)' : 'color-mix(in srgb, var(--foreground), transparent 93%)',
                      color: isComparisonView ? 'var(--primary-foreground)' : 'color-mix(in srgb, var(--foreground), transparent 45%)',
                      border: isComparisonView ? 'none' : '1px solid color-mix(in srgb, var(--foreground), transparent 88%)',
                    }}
                  >
                    {getLocalizedText(compareLabel, lang)}
                  </button>
                ) : null}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeView}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.35 }}
                >
                  {isComparisonView && hasMultipleYears ? (
                    <>
                      <div className="flex items-center gap-3 mb-5">
                        <span className="editorial-kicker text-xs">
                          {getLocalizedText(compareLabel, lang)}
                        </span>
                        <div className="flex-1 h-px editorial-rule" />
                      </div>

                      <div className={`grid gap-6 ${selectedDashboard.years.length > 1 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'} mb-8`}>
                        {selectedDashboard.years.map((year, index) => {
                          const summaryMetric = buildYearSummaryMetric(year);

                          if (!summaryMetric) {
                            return null;
                          }

                          return (
                            <NutritionCard
                              key={year.id}
                              title={getLocalizedText(summaryMetric.label, lang)}
                              color={summaryMetric.color}
                              icon={iconMap[summaryMetric.icon]}
                              startPct={summaryMetric.start.percentage}
                              endPct={summaryMetric.end?.percentage}
                              startCount={summaryMetric.start.number}
                              endCount={summaryMetric.end?.number}
                              totalStudents={totalStudentsForYear(year)}
                              schoolName={year.label}
                              delay={0.08 * (index + 1)}
                              showComparison={Boolean(summaryMetric.end)}
                              compact
                              t={t}
                            />
                          );
                        })}
                      </div>

                      <ComparisonChart
                        title={
                          lang === 'pt'
                            ? 'Comparação de anos · Indicador principal (%)'
                            : 'Year comparison · Main indicator (%)'
                        }
                        data={selectedDashboard.years
                          .map((year) => {
                            const summaryMetric = buildYearSummaryMetric(year);
                            if (!summaryMetric) return null;

                            return {
                              name: year.label,
                              inicio: summaryMetric.start.percentage,
                              fim: summaryMetric.end?.percentage,
                              color: summaryMetric.color,
                            };
                          })
                          .filter(Boolean) as { name: string; inicio: number; fim?: number; color: string }[]}
                        showEnd={selectedDashboard.years.some((year) => Boolean(buildYearSummaryMetric(year)?.end))}
                        delay={0.2}
                        t={t}
                      />
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 mb-5">
                        <span className="editorial-kicker text-xs">
                          {selectedYear.label} · {getLocalizedText(selectedYear.sectionLabel, lang)}
                        </span>
                        <div className="flex-1 h-px editorial-rule" />
                      </div>

                      <div className={`grid gap-8 ${hasMultipleSchools ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'}`}>
                        {selectedYear.schools.map((school) => (
                          <div key={school.id} className="min-w-0">
                            <div className="flex items-center gap-3 mb-5">
                              <span className="editorial-kicker text-xs">
                                {selectedYear.label} · {school.name}
                              </span>
                              <div className="flex-1 h-px editorial-rule" />
                            </div>

                            <div
                              className={`grid gap-5 ${
                                school.metrics.length === 1
                                  ? 'grid-cols-1'
                                  : school.metrics.length === 2
                                    ? 'grid-cols-1 md:grid-cols-2'
                                    : 'grid-cols-1 md:grid-cols-2'
                              }`}
                            >
                              {school.metrics.map((metric, index) => (
                                <NutritionCard
                                  key={metric.id}
                                  title={getLocalizedText(metric.label, lang)}
                                  color={metric.color}
                                  icon={iconMap[metric.icon]}
                                  startPct={metric.start.percentage}
                                  endPct={metric.end?.percentage}
                                  startCount={metric.start.number}
                                  endCount={metric.end?.number}
                                  totalStudents={school.totalStudents}
                                  schoolName={school.name}
                                  delay={0.08 * (index + 1)}
                                  showComparison={Boolean(metric.end)}
                                  compact
                                  t={t}
                                />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {showCombinedSection ? (
                        <>
                          <div className="flex items-center gap-3 mb-5">
                            <span className="editorial-kicker text-xs">
                              {selectedYear.label} · {getLocalizedText(copy.combinedSection, lang)}
                            </span>
                            <div className="flex-1 h-px editorial-rule" />
                          </div>

                          <div className={`grid gap-5 mb-8 ${showComparisonChart ? 'grid-cols-1 xl:grid-cols-[minmax(0,1fr)_420px]' : 'grid-cols-1'}`}>
                            <div
                              className={`grid gap-5 ${
                                combinedMetrics.length > 1
                                  ? 'grid-cols-1 md:grid-cols-2'
                                  : 'grid-cols-1'
                              }`}
                            >
                              {combinedMetrics.map((metric, index) => (
                                <NutritionCard
                                  key={metric.id}
                                  title={getLocalizedText(metric.label, lang)}
                                  color={metric.color}
                                  icon={iconMap[metric.icon]}
                                  startPct={metric.start.percentage}
                                  endPct={metric.end?.percentage}
                                  startCount={metric.start.number}
                                  endCount={metric.end?.number}
                                  totalStudents={selectedYear.schools.reduce((sum, school) => sum + school.totalStudents, 0)}
                                  schoolName={selectedYear.combinedSchoolName ?? selectedDashboard.programName}
                                  delay={0.2 + index * 0.08}
                                  showComparison={Boolean(metric.end)}
                                  compact
                                  t={t}
                                />
                              ))}
                            </div>

                            {showComparisonChart ? (
                              <ComparisonChart
                                title={getLocalizedText(selectedYear.comparisonTitle, lang)}
                                data={selectedYear.comparisonSeries.map((series) => ({
                                  name: getLocalizedText(series.name, lang),
                                  inicio: series.start,
                                  fim: series.end,
                                  color: series.color,
                                }))}
                                showEnd={selectedYear.comparisonShowEnd}
                                delay={0.3}
                                t={t}
                              />
                            ) : null}
                          </div>
                        </>
                      ) : showComparisonChart ? (
                        <>
                          <div className="flex items-center gap-3 mb-5">
                            <span className="editorial-kicker text-xs">
                              {selectedYear.label} · {getLocalizedText(selectedYear.sectionLabel, lang)}
                            </span>
                            <div className="flex-1 h-px editorial-rule" />
                          </div>
                          <ComparisonChart
                            title={getLocalizedText(selectedYear.comparisonTitle, lang)}
                            data={selectedYear.comparisonSeries.map((series) => ({
                              name: getLocalizedText(series.name, lang),
                              inicio: series.start,
                              fim: series.end,
                              color: series.color,
                            }))}
                            showEnd={selectedYear.comparisonShowEnd}
                            delay={0.3}
                            t={t}
                          />
                        </>
                      ) : null}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              <GlobalContext
                lang={lang}
                t={t}
                stats={activeGlobalStats}
              />

              <footer className="mt-16 pt-8 border-t border-foreground/8">
                <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-4">
                  <div>
                    <p className="editorial-kicker text-[10px] mb-1">
                      {getLocalizedText(copy.sources, lang)}
                    </p>
                    <p className="readable-copy text-xs">
                      {getLocalizedText(copy.sourceLine, lang)}
                    </p>
                    <p className="editorial-note text-[10px] mt-1">
                      {getLocalizedText(copy.footerContext, lang)} · {getLocalizedText(selectedDashboard.countryName, lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 opacity-70">
                    <img src={logoSrc} alt="LifeChild logo" className="h-10 w-auto object-contain" />
                  </div>
                </div>
              </footer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
