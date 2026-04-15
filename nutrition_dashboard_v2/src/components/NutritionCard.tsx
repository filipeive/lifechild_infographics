import React from 'react';
import { motion } from 'framer-motion';
import ArcChart from './ArcChart';

interface NutritionCardProps {
  title: string;
  color: string;
  icon: React.ReactNode;
  startPct: number;
  endPct?: number;
  startCount: number;
  endCount?: number;
  totalStudents: number;
  schoolName: string;
  delay?: number;
  showComparison?: boolean;
  compact?: boolean;
  t: {
    children: string;
    start: string;
    end: string;
    totalInSchool: string;
    alunos: string;
  };
}

const NutritionCard: React.FC<NutritionCardProps> = ({
  title,
  color,
  icon,
  startPct,
  endPct,
  startCount,
  endCount,
  totalStudents,
  schoolName,
  delay = 0,
  showComparison = true,
  compact = false,
  t,
}) => {
  const hasImprovement = endPct !== undefined && endPct < startPct;
  const improvement = endPct !== undefined ? ((startPct - endPct) / startPct) * 100 : 0;
  const chartSize = compact ? 108 : 130;
  const chartStroke = compact ? 10 : 12;

  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      className={`rounded-2xl ${compact ? 'p-4 gap-3' : 'p-6 gap-4'} flex flex-col relative overflow-hidden`}
      style={{
        background: 'rgba(var(--card), 0.5)',
        border: `1px solid ${color}30`,
        boxShadow: `0 4px 32px ${color}15`,
      }}
    >
      {/* Color accent top bar */}
      <div
        className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
        style={{ background: color }}
      />

      {/* Header */}
      <div className={`flex items-center ${compact ? 'gap-2' : 'gap-3'} mt-1`}>
        <div
          className={`${compact ? 'w-9 h-9 rounded-lg' : 'w-10 h-10 rounded-xl'} flex items-center justify-center flex-shrink-0`}
          style={{ background: `${color}20` }}
        >
          <span style={{ color }}>{icon}</span>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest" style={{ color }}>
            {schoolName}
          </p>
          <h3 className={`text-foreground font-bold leading-tight ${compact ? 'text-[13px]' : 'text-sm'}`}>{title}</h3>
        </div>
      </div>

      {/* Charts row */}
      <div className={`flex ${compact ? 'gap-2' : 'gap-4'} items-center ${showComparison && endPct !== undefined ? 'justify-around' : 'justify-center'}`}>
        <div className="flex flex-col items-center gap-1">
          <ArcChart
            percentage={startPct}
            color={color}
            size={chartSize}
            strokeWidth={chartStroke}
            sublabel={`${startCount} ${t.children}`}
          />
          <span className="text-xs readable-label font-mono uppercase tracking-wider">{t.start}</span>
        </div>

        {showComparison && endPct !== undefined && (
          <>
            {/* Arrow */}
            <div className="flex flex-col items-center gap-1">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path d="M4 14h20M14 6l8 8-8 8" stroke={hasImprovement ? '#22c55e' : '#ef4444'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {hasImprovement && (
                <span className="text-[10px] font-bold text-green-500 font-mono">
                  -{improvement.toFixed(0)}%
                </span>
              )}
            </div>

            <div className="flex flex-col items-center gap-1">
              <ArcChart
                percentage={endPct}
                color={hasImprovement ? '#22c55e' : color}
                size={chartSize}
                strokeWidth={chartStroke}
                sublabel={`${endCount} ${t.children}`}
              />
              <span className="text-xs readable-label font-mono uppercase tracking-wider">{t.end}</span>
            </div>
          </>
        )}
      </div>

      {/* Bottom stat */}
      <div className="border-t border-foreground/8 pt-3 flex justify-between items-center">
        <span className="readable-meta text-xs font-mono">{t.totalInSchool}</span>
        <span className="readable-copy text-xs font-bold font-mono">{totalStudents} {t.alunos}</span>
      </div>
    </motion.div>
  );
};

export default NutritionCard;
