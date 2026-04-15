import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, Globe, Loader2, Moon, Settings, Sun, X, ArrowUpRight } from 'lucide-react';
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

const DotGridBg: React.FC<{ opacity?: string }> = ({ opacity = 'opacity-[0.035]' }) => (
  <div className={`absolute inset-0 pointer-events-none overflow-hidden ${opacity}`} aria-hidden>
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
const EXPORT_SERVICE_URL =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.port === '5173')
    ? 'http://127.0.0.1:4318'
    : '/lifechild_export';

const ImpactBanner: React.FC<{ dashboard: CountryDashboard; lang: Locale }> = ({ dashboard, lang }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.97 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay: 0.1, duration: 0.7 }}
    className="rounded-3xl p-6 md:p-10 relative overflow-hidden shadow-2xl"
    style={{
      background: 'linear-gradient(135deg, rgba(255,107,74,0.22) 0%, rgba(255,107,74,0.08) 60%, rgba(34,197,94,0.12) 100%)',
      border: '1px solid rgba(255,107,74,0.40)',
    }}
  >
    <DotGridBg opacity="opacity-[0.05]" />
    <div className="relative z-10 flex flex-col xl:flex-row xl:items-center gap-8 xl:gap-16">
      <div className="flex-shrink-0">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mb-2">
          {getLocalizedText(dashboard.impact.eyebrow, lang)}
        </p>
        <div className="flex items-baseline gap-4">
          <span className="text-8xl md:text-9xl font-black leading-none bg-gradient-to-br from-[#22c55e] to-[#16a34a] bg-clip-text text-transparent" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            {dashboard.impact.value}
          </span>
          <div className="flex flex-col">
             <span className="text-xl md:text-2xl font-black leading-[1.1] max-w-[220px]">
               {getLocalizedText(dashboard.impact.description, lang)}
             </span>
             <p className="text-xs font-medium opacity-50 mt-3 max-w-[280px]">
               {getLocalizedText(dashboard.impact.footnote, lang)}
             </p>
          </div>
        </div>
      </div>

      <div className="hidden xl:block w-px h-24 bg-foreground/10" />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 flex-1">
        {dashboard.impact.stats.map((stat, i) => (
          <div key={i} className="group flex flex-col p-4 rounded-2xl bg-foreground/[0.03] border border-foreground/[0.05] hover:bg-foreground/[0.06] transition-colors">
            <div className="flex items-baseline gap-1 mb-1">
              <span className="text-3xl font-black tracking-tight" style={{ color: stat.color }}>{stat.value}</span>
              {stat.unit && <span className="text-[10px] font-black opacity-30 uppercase">{getLocalizedText(stat.unit, lang)}</span>}
            </div>
            <p className="text-[9px] font-black opacity-40 uppercase tracking-widest leading-tight">
              {getLocalizedText(stat.label, lang)}
            </p>
            <div className="mt-4 flex items-center gap-1 text-[9px] font-bold text-green-500/80">
               <ArrowUpRight size={10} />
               <span>ACTUALIZADO</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  </motion.div>
);

const buildYearSummaryMetric = (year: CountryDashboard['years'][number]) => {
  if (year.combinedMetrics?.[0]) return year.combinedMetrics[0];
  return year.schools[0]?.metrics[0];
};

const totalStudentsForYear = (year: CountryDashboard['years'][number]) =>
  year.schools.reduce((sum, school) => sum + school.totalStudents, 0);

const compareLabel: LocalizedText = { pt: 'Comparar Anos', en: 'Compare Years' };

const getUrlConfig = () => {
  if (typeof window === 'undefined') return { exportMode: false, country: null, view: null, lang: null, theme: null, format: null };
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
  const [lang, setLang] = useState<Locale>((urlConfig.lang ?? 'pt') as Locale);
  const [theme, setTheme] = useState<ThemeMode>((urlConfig.theme ?? 'dark') as ThemeMode);
  const [format, setFormat] = useState<ExportFormat>((urlConfig.format ?? 'pdf') as ExportFormat);
  const [isExporting, setIsExporting] = useState(false);
  const [editorStatus, setEditorStatus] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const dashboardRef = useRef<HTMLDivElement>(null);

  const selectedDashboard = useMemo(
    () => catalog.find((item) => item.id === selectedCountryId) ?? catalog[0],
    [catalog, selectedCountryId],
  );

  const [activeView, setActiveView] = useState<string>(selectedDashboard.years[0]?.id || '');
  const isComparisonView = activeView === COMPARE_VIEW_ID;
  const hasMultipleYears = selectedDashboard.years.length > 1;

  const selectedYear = useMemo(() => {
    if (isComparisonView) return selectedDashboard?.years[0];
    return selectedDashboard?.years.find((item) => item.id === activeView) ?? selectedDashboard?.years[0];
  }, [selectedDashboard, activeView, isComparisonView]);

  useEffect(() => {
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [theme]);

  if (!selectedDashboard) return null;
  const currentYear = selectedYear || selectedDashboard.years[0];
  if (!currentYear) return null;

  const copy = selectedDashboard.copy;
  const isSingleSchool = currentYear.singleSchoolCampus === true || currentYear.schools.length <= 1;
  const hasMultipleSchools = !isSingleSchool;
  const showCombinedSection = hasMultipleSchools && Boolean(currentYear.combinedMetrics?.length);
  const yearSelectValue = isComparisonView ? COMPARE_VIEW_ID : currentYear.id;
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
    setCatalog((current) => current.map((item) => (item.id === selectedDashboard.id ? updater(item) : item)));
    setEditorStatus(lang === 'pt' ? 'Alterações aplicadas.' : 'Changes applied.');
  };

  const updateCurrentYear = (updater: (year: CountryDashboard['years'][number]) => CountryDashboard['years'][number]) => {
    updateSelectedDashboard((dashboard) => ({
      ...dashboard,
      years: dashboard.years.map((year) => (year.id === currentYear.id ? updater(year) : year)),
    }));
  };

  const resetJsonChanges = () => {
    const original = originalDashboards.current.find((item) => item.id === selectedDashboard.id) ?? originalDashboards.current[0];
    if (original) {
      setCatalog((current) => current.map((item) => (item.id === selectedDashboard.id ? cloneDashboardList([original])[0] : item)));
      setEditorStatus(lang === 'pt' ? 'Dados repostos.' : 'Data restored.');
    }
  };

  const exportDashboard = async () => {
    setIsExporting(true);
    setExportError(null);
    try {
      const response = await fetch(`${EXPORT_SERVICE_URL}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ country: selectedDashboard.id, view: isComparisonView ? COMPARE_VIEW_ID : currentYear.id, lang, theme, format }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Export failed.');
      if (payload.downloadUrl) window.open(payload.downloadUrl, '_blank');
      setEditorStatus(lang === 'pt' ? `Ficheiro ${format.toUpperCase()} gerado.` : `${format.toUpperCase()} file generated.`);
    } catch (e) {
      setExportError(lang === 'pt' ? 'Erro na exportação. Verifica se o serviço está ativo.' : 'Export error. check if service is running.');
    } finally {
      setIsExporting(false);
    }
  };

  const renderEditorContent = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <p className="text-[10px] font-bold opacity-40 uppercase tracking-widest mb-2">Painel de Controlo</p>
          <Select value={selectedCountryId} onValueChange={setSelectedCountryId}>
            <SelectTrigger className="panel-field"><SelectValue /></SelectTrigger>
            <SelectContent>
              {catalog.map((item) => (<SelectItem key={item.id} value={item.id}>{getLocalizedText(item.countryName, lang)}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>

        <Select value={yearSelectValue} onValueChange={setActiveView}>
          <SelectTrigger className="panel-field"><SelectValue /></SelectTrigger>
          <SelectContent>
            {selectedDashboard.years.map((year) => (<SelectItem key={year.id} value={year.id}>{year.label}</SelectItem>))}
            {hasMultipleYears && <SelectItem value={COMPARE_VIEW_ID}>{getLocalizedText(compareLabel, lang)}</SelectItem>}
          </SelectContent>
        </Select>

        <div className="grid grid-cols-2 gap-2">
          <Select value={lang} onValueChange={(v) => setLang(v as Locale)}>
            <SelectTrigger className="panel-field"><SelectValue /></SelectTrigger>
            <SelectContent>{languageOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label[lang]}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={theme} onValueChange={(v) => setTheme(v as ThemeMode)}>
            <SelectTrigger className="panel-field"><SelectValue /></SelectTrigger>
            <SelectContent>{themeOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label[lang]}</SelectItem>)}</SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-2">
           <Select value={format} onValueChange={(v) => setFormat(v as ExportFormat)}>
            <SelectTrigger className="panel-field"><SelectValue /></SelectTrigger>
            <SelectContent>{exportOptions.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
          </Select>
          <button onClick={exportDashboard} disabled={isExporting} className="h-10 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center gap-2 disabled:opacity-50">
            {isExporting ? <Loader2 className="animate-spin" size={16} /> : <Download size={14} />}
            OK
          </button>
        </div>
      </div>

      <div className="pt-6 border-t border-border/10 space-y-5 pb-10">
        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30">Configuração Regional</h3>
        <div className="space-y-3">
          <div>
            <p className="text-[9px] font-bold opacity-40 uppercase mb-1">Localidade (PT / EN)</p>
            <div className="grid grid-cols-2 gap-2">
              <Input value={selectedDashboard.copy.location.pt} onChange={e => updateSelectedDashboard(d => ({ ...d, copy: { ...d.copy, location: { ...d.copy.location, pt: e.target.value } } }))} className="bg-background/50 text-[11px]" />
              <Input value={selectedDashboard.copy.location.en} onChange={e => updateSelectedDashboard(d => ({ ...d, copy: { ...d.copy, location: { ...d.copy.location, en: e.target.value } } }))} className="bg-background/50 text-[11px]" />
            </div>
          </div>
          <div>
             <p className="text-[9px] font-bold opacity-40 uppercase mb-1">Descrição Hero (PT / EN)</p>
             <div className="space-y-2">
               <Textarea value={selectedDashboard.copy.heroDescription.pt} onChange={e => updateSelectedDashboard(d => ({ ...d, copy: { ...d.copy, heroDescription: { ...d.copy.heroDescription, pt: e.target.value } } }))} className="bg-background/50 text-[10px] min-h-[60px]" />
               <Textarea value={selectedDashboard.copy.heroDescription.en} onChange={e => updateSelectedDashboard(d => ({ ...d, copy: { ...d.copy, heroDescription: { ...d.copy.heroDescription, en: e.target.value } } }))} className="bg-background/50 text-[10px] min-h-[60px]" />
             </div>
          </div>
        </div>

        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 pt-4">Métricas de Impacto</h3>
        <div className="space-y-3">
           <div>
             <p className="text-[9px] font-bold opacity-40 uppercase mb-1">Valor Principal</p>
             <Input value={selectedDashboard.impact.value} onChange={e => updateSelectedDashboard(d => ({ ...d, impact: { ...d.impact, value: e.target.value } }))} className="bg-background/50 text-[11px]" />
           </div>
           <div>
             <p className="text-[9px] font-bold opacity-40 uppercase mb-1">Descrição Impacto (PT / EN)</p>
             <div className="space-y-2">
                <Input value={selectedDashboard.impact.description.pt} onChange={e => updateSelectedDashboard(d => ({ ...d, impact: { ...d.impact, description: { ...d.impact.description, pt: e.target.value } } }))} className="bg-background/50 text-[11px]" />
                <Input value={selectedDashboard.impact.description.en} onChange={e => updateSelectedDashboard(d => ({ ...d, impact: { ...d.impact, description: { ...d.impact.description, en: e.target.value } } }))} className="bg-background/50 text-[11px]" />
             </div>
           </div>
        </div>

        <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-30 pt-4">Definições do Ano</h3>
        <div className="space-y-3">
           <div>
              <p className="text-[9px] font-bold opacity-40 uppercase mb-1">Tipo de Relatório</p>
              <Select value={currentYear.reportType ?? 'annual'} onValueChange={v => updateCurrentYear(y => ({ ...y, reportType: v as ReportType }))}>
                <SelectTrigger className="panel-field"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(['annual', 'midyear', 'quarterly'] as ReportType[]).map(rt => <SelectItem key={rt} value={rt}>{getLocalizedText(reportTypeLabels[rt], lang)}</SelectItem>)}
                </SelectContent>
              </Select>
           </div>
           <div className="flex items-center justify-between p-2 rounded-lg bg-foreground/5">
              <span className="text-[10px] font-bold opacity-50 uppercase">Campus Único</span>
              <button onClick={() => updateCurrentYear(y => ({ ...y, singleSchoolCampus: !y.singleSchoolCampus }))} className={`w-8 h-4 rounded-full transition-colors relative ${currentYear.singleSchoolCampus ? 'bg-primary' : 'bg-foreground/20'}`}>
                <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-transform ${currentYear.singleSchoolCampus ? 'left-4.5' : 'left-0.5'}`} />
              </button>
           </div>
        </div>

        <div className="pt-6 flex flex-col gap-2">
           <button onClick={resetJsonChanges} className="w-full h-9 rounded-lg border border-border/40 text-[9px] font-bold uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity">Repor Valores Originais</button>
           {editorStatus && <p className="text-[10px] text-green-500 text-center">{editorStatus}</p>}
           {exportError && <p className="text-[10px] text-red-500 text-center">{exportError}</p>}
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex flex-col lg:flex-row transition-colors duration-500 font-sans ${theme === 'dark' ? 'bg-[#0f1115] text-[#e0e0e0]' : 'bg-[#f8f9fb] text-[#1a1c21]'}`}>
      <div className="fixed inset-0 pointer-events-none opacity-[0.05]">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-green-500/10 blur-[150px] rounded-full animate-pulse-slow" />
      </div>

      {!urlConfig.exportMode && (
        <>
          <AnimatePresence>
            {isPanelOpen && (
              <>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsPanelOpen(false)} className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm lg:hidden" />
                <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 25 }} className="fixed inset-y-0 left-0 z-[70] w-full max-w-[300px] bg-background border-r border-border/60 p-6 overflow-y-auto lg:hidden">
                  <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/10">
                    <img src={logoSrc} className="h-6 w-auto" alt="Logo" />
                    <button onClick={() => setIsPanelOpen(false)} className="p-2 text-foreground/40 hover:text-foreground"><X size={20} /></button>
                  </div>
                  {renderEditorContent()}
                </motion.div>
              </>
            )}
          </AnimatePresence>

          <aside className="hidden lg:block w-[320px] shrink-0 border-r border-border/10 bg-background/20 backdrop-blur-xl h-screen sticky top-0 overflow-y-auto p-6 scrollbar-hide">
             <div className="flex items-center gap-2 mb-8 pb-4 border-b border-border/10">
               <img src={logoSrc} className="h-7 w-auto" alt="Logo" />
               <span className="text-[10px] font-black opacity-30 tracking-[0.3em] uppercase">Admin Console</span>
             </div>
             {renderEditorContent()}
          </aside>
        </>
      )}

      <main className="flex-1 relative z-10 w-full min-w-0">
        {!urlConfig.exportMode && (
          <div className="lg:hidden flex items-center justify-between px-4 h-14 border-b border-border/5 bg-background/40 backdrop-blur-md sticky top-0 z-40">
            <img src={logoSrc} className="h-6 w-auto" alt="Logo" />
            <button onClick={() => setIsPanelOpen(true)} className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20"><Settings size={20} /></button>
          </div>
        )}

        <div className={`p-4 md:p-10 max-w-[1500px] mx-auto ${urlConfig.exportMode ? 'p-0' : ''}`}>
          <div ref={dashboardRef} data-export-root="true" data-export-ready="true" className="relative rounded-[32px] md:rounded-[48px] border border-border/40 bg-background/80 overflow-hidden shadow-[0_32px_120px_rgba(0,0,0,0.15)] transition-all duration-700">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,107,74,0.12),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(34,197,94,0.10),transparent_40%)]" />
            <DotGridBg opacity="opacity-[0.02]" />

            <div className="relative z-10 px-5 md:px-12 py-10 pb-24">
              <header className="flex flex-col sm:flex-row items-center justify-between gap-8 mb-16">
                <div className="flex items-center gap-6">
                   <img src={logoSrc} className="h-16 w-auto object-contain drop-shadow-sm" alt="Logo" />
                   <div>
                     <p className="text-[10px] font-black tracking-[0.4em] opacity-40 uppercase mb-1">{copy.orgTag}</p>
                     <h1 className="text-3xl md:text-4xl font-black tracking-tighter leading-none">{getLocalizedText(copy.nutritionTitle, lang)}</h1>
                     <p className="text-sm font-medium opacity-50 mt-2">{getLocalizedText(copy.location, lang)}</p>
                   </div>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-[10px] font-black opacity-30 uppercase tracking-[0.2em] mb-1">{getLocalizedText(copy.reportLabel, lang)}</p>
                  <p className="text-2xl font-black text-primary tracking-tighter">{copy.reportRange}</p>
                  <p className="text-[9px] font-bold opacity-30 mt-1 uppercase tracking-widest">{getLocalizedText(copy.verifiedLine, lang)}</p>
                </div>
              </header>

              <ImpactBanner dashboard={selectedDashboard} lang={lang} />

              <div className="flex gap-2.5 mt-16 mb-10 flex-wrap">
                {selectedDashboard.years.map(y => (
                  <button key={y.id} onClick={() => setActiveView(y.id)} 
                    className={`px-6 py-2.5 rounded-2xl text-xs font-black transition-all duration-300 tracking-wider ${activeView === y.id ? 'bg-primary text-white shadow-xl shadow-primary/25 scale-105' : 'bg-foreground/[0.04] hover:bg-foreground/[0.08] opacity-60'}`}>
                    {y.label}
                  </button>
                ))}
                {hasMultipleYears && (
                  <button onClick={() => setActiveView(COMPARE_VIEW_ID)}
                    className={`px-6 py-2.5 rounded-2xl text-xs font-black transition-all duration-300 tracking-wider ${isComparisonView ? 'bg-primary text-white shadow-xl shadow-primary/25 scale-105' : 'bg-foreground/[0.04] hover:bg-foreground/[0.08] opacity-60'}`}>
                    {getLocalizedText(compareLabel, lang)}
                  </button>
                )}
              </div>

              <AnimatePresence mode="wait">
                <motion.div key={activeView} initial={{ opacity: 0, scale: 0.99, y: 15 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.5 }}>
                  {isComparisonView ? (
                    <div className="space-y-10">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                          {selectedDashboard.years.map(y => {
                             const m = buildYearSummaryMetric(y);
                             return m ? <NutritionCard key={y.id} title={getLocalizedText(m.label, lang)} color={m.color} icon={iconMap[m.icon]} startPct={m.start.percentage} endPct={m.end?.percentage} startCount={m.start.number} endCount={m.end?.number} totalStudents={totalStudentsForYear(y)} schoolName={y.label} t={t} /> : null;
                          })}
                       </div>
                    </div>
                  ) : (
                    <div className="space-y-10">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        {currentYear.schools.map((s, i) => (
                          <div key={i} className="space-y-10 group">
                             <div className="flex items-center gap-4">
                                <span className="text-[11px] font-black opacity-30 tracking-[0.4em] uppercase">{currentYear.label} · {s.name}</span>
                                <div className="flex-1 h-px bg-foreground/10 group-hover:bg-primary/20 transition-colors" />
                             </div>
                             <div className="grid grid-cols-1 gap-8">
                               {s.metrics.map((m, j) => (
                                 <NutritionCard key={j} title={getLocalizedText(m.label, lang)} color={m.color} icon={iconMap[m.icon]} startPct={m.start.percentage} endPct={m.end?.percentage} startCount={m.start.number} endCount={m.end?.number} totalStudents={s.totalStudents} schoolName={s.name} t={t} />
                               ))}
                             </div>
                          </div>
                        ))}
                      </div>

                      {showCombinedSection && (
                        <div className="space-y-8 pt-16 border-t border-border/5">
                           <div className="flex items-center gap-4">
                              <span className="text-[11px] font-black opacity-30 tracking-[0.4em] uppercase">{currentYear.label} · Visão Combinada</span>
                              <div className="flex-1 h-px bg-foreground/10" />
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                             {currentYear.combinedMetrics?.map((m, i) => (
                               <NutritionCard key={i} title={getLocalizedText(m.label, lang)} color={m.color} icon={iconMap[m.icon]} startPct={m.start.percentage} endPct={m.end?.percentage} startCount={m.start.number} endCount={m.end?.number} totalStudents={totalStudentsForYear(currentYear)} schoolName="Combo" t={t} />
                             ))}
                           </div>
                        </div>
                      )}

                      {currentYear.comparisonSeries.length > 0 && (
                        <div className="pt-16 pb-8">
                           <ComparisonChart 
                            title={getLocalizedText(copy.comparative, lang)} 
                            data={currentYear.comparisonSeries} 
                            t={t} 
                            lang={lang}
                           />
                        </div>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* ── Global Context Section ───────────────────────────────────── */}
              <div className="mt-24 pt-20 border-t border-border/10">
                <GlobalContext stats={activeGlobalStats} lang={lang} t={t} />
              </div>

              {/* ── Dashboard Footer ────────────────────────────────────────── */}
              <footer className="mt-20 pt-10 flex flex-col md:flex-row items-center justify-between gap-8 border-t border-border/5 opacity-40 hover:opacity-100 transition-opacity">
                 <div className="flex items-center gap-3">
                   <img src={logoSrc} className="h-6 w-auto grayscale brightness-125" alt="Life Child" />
                   <p className="text-[10px] font-black uppercase tracking-[0.2em]">© 2026 Life Child International</p>
                 </div>
                 <div className="flex gap-6 text-[9px] font-bold uppercase tracking-widest">
                    <a href="#" className="hover:text-primary transition-colors">Privacy</a>
                    <a href="#" className="hover:text-primary transition-colors">Terms</a>
                    <a href="#" className="hover:text-primary transition-colors">Support</a>
                 </div>
              </footer>
            </div>

            <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-primary via-[#22c55e] to-primary/60" />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
