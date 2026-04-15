import React, { useEffect, useRef } from 'react';

interface ArcChartProps {
  percentage: number;
  color: string;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  animate?: boolean;
}

const ArcChart: React.FC<ArcChartProps> = ({
  percentage,
  color,
  size = 160,
  strokeWidth = 14,
  label,
  sublabel,
  animate = true,
}) => {
  const circleRef = useRef<SVGCircleElement>(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedPct = Math.min(Math.max(percentage, 0), 100);
  const dashOffset = circumference - (clampedPct / 100) * circumference;

  useEffect(() => {
    if (!animate || !circleRef.current) return;
    const el = circleRef.current;
    el.style.strokeDashoffset = String(circumference);
    requestAnimationFrame(() => {
      el.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(0.4,0,0.2,1)';
      el.style.strokeDashoffset = String(dashOffset);
    });
  }, [circumference, dashOffset, animate]);

  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} style={{ overflow: 'visible' }}>
        {/* Background track */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="currentColor"
          className="text-foreground/10"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {/* Colored arc */}
        <circle
          ref={circleRef}
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animate ? circumference : dashOffset}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ filter: `drop-shadow(0 0 6px ${color}40)` }}
        />
        {/* Center text */}
        <text
          x={cx}
          y={cy - 4}
          textAnchor="middle"
          dominantBaseline="middle"
          className="fill-foreground"
          fontSize={size * 0.18}
          fontWeight="800"
          fontFamily="Montserrat, sans-serif"
        >
          {clampedPct.toFixed(1)}%
        </text>
        {sublabel && (
          <text
            x={cx}
            y={cy + size * 0.14}
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-foreground/55"
            fontSize={size * 0.085}
            fontFamily="IBM Plex Mono, monospace"
          >
            {sublabel}
          </text>
        )}
      </svg>
      {label && (
        <span
          className="text-center font-semibold uppercase tracking-widest text-xs"
          style={{ color, letterSpacing: '0.12em' }}
        >
          {label}
        </span>
      )}
    </div>
  );
};

export default ArcChart;
