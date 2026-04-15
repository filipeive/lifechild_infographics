import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  LocalizedText,
  Locale,
  getLocalizedText,
} from '@/lib/index';

interface ComparisonChartProps {
  title: string;
  data: {
    name: LocalizedText;
    start: number;
    end?: number;
    color: string;
  }[];
  showEnd?: boolean;
  delay?: number;
  t: {
    start: string;
    end: string;
    comparative: string;
  };
  lang: Locale;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="rounded-xl p-3 text-xs bg-card border border-border shadow-xl">
        <p className="font-bold text-foreground mb-2">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name}: <strong>{p.value.toFixed(2)}%</strong>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const ComparisonChart: React.FC<ComparisonChartProps> = ({ title, data, showEnd = true, delay = 0, t, lang }) => {
  const chartData = data.map((d) => ({
    name: getLocalizedText(d.name, lang),
    [t.start]: d.start,
    ...(showEnd && d.end !== undefined ? { [t.end]: d.end } : {}),
  }));

  const startColor = '#FF6B4A';
  const endColor = '#22c55e';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6 }}
      className="rounded-2xl p-6 panel-surface border border-border/60"
    >
      <p className="readable-eyebrow text-xs font-mono uppercase tracking-widest mb-1">{t.comparative}</p>
      <h3 className="text-foreground font-bold mb-5">{title}</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={chartData} margin={{ top: 4, right: 4, left: -16, bottom: 4 }} barGap={4} barCategoryGap="30%">
          <CartesianGrid strokeDasharray="3 3" stroke="color-mix(in srgb, var(--foreground), transparent 94%)" vertical={false} />
          <XAxis dataKey="name" tick={{ fill: 'color-mix(in srgb, var(--foreground), transparent 55%)', fontSize: 11, fontFamily: 'IBM Plex Mono' }} axisLine={false} tickLine={false} />
          <YAxis
            tickFormatter={(v: number) => `${v.toFixed(0)}%`}
            tick={{ fill: 'color-mix(in srgb, var(--foreground), transparent 65%)', fontSize: 10, fontFamily: 'IBM Plex Mono' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          {showEnd && <Legend wrapperStyle={{ color: 'color-mix(in srgb, var(--foreground), transparent 45%)', fontSize: 11 }} />}
          <Bar dataKey={t.start} fill={startColor} radius={[6, 6, 0, 0]}>
            {chartData.map((_, index) => (
              <Cell key={`cell-start-${index}`} fill={startColor} />
            ))}
          </Bar>
          {showEnd && (
            <Bar dataKey={t.end} fill={endColor} radius={[6, 6, 0, 0]}>
              {chartData.map((_, index) => (
                <Cell key={`cell-end-${index}`} fill={endColor} />
              ))}
            </Bar>
          )}
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export default ComparisonChart;
