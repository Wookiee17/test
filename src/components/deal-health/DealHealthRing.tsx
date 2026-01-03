import React, { useEffect, useMemo, useState } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { DealHealthRingSegment } from '@/types/dealHealth';

type RingColorKey = 'outer' | 'middle' | 'inner';

const TRACK_CLASS = 'text-teams-divider';

const GRADIENT_ID_BY_RING: Record<RingColorKey, string> = {
  outer: 'deal-health-ring-outer',
  middle: 'deal-health-ring-middle',
  inner: 'deal-health-ring-inner',
};

interface DealHealthRingProps {
  segments: [DealHealthRingSegment, DealHealthRingSegment, DealHealthRingSegment];
  size?: number;
  strokeWidth?: number;
  onClick?: () => void;
}

const clampPercent = (value: number): number => {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
};

const getRingGeometry = (size: number, strokeWidth: number) => {
  const center = size / 2;
  const ringSpacing = strokeWidth + 6;

  const radii = [
    center - strokeWidth / 2,
    center - strokeWidth / 2 - ringSpacing,
    center - strokeWidth / 2 - ringSpacing * 2,
  ];

  return { center, radii };
};

const AnimatedArc: React.FC<{
  label: string;
  ringKey: RingColorKey;
  radius: number;
  center: number;
  strokeWidth: number;
  value: number;
  animate: boolean;
  tooltip: DealHealthRingSegment['tooltip'];
  onClick?: () => void;
}> = ({ label, ringKey, radius, center, strokeWidth, value, animate, tooltip, onClick }) => {
  const clamped = clampPercent(value);
  const circumference = 2 * Math.PI * radius;
  const dashArray = circumference;
  const dashOffset = useMemo(() => {
    const progress = animate ? clamped / 100 : 0;
    return dashArray * (1 - progress);
  }, [animate, clamped, dashArray]);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <g className="cursor-pointer" onClick={onClick}>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke="currentColor"
            className={TRACK_CLASS}
            strokeWidth={strokeWidth}
            opacity={0.35}
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="transparent"
            stroke={`url(#${GRADIENT_ID_BY_RING[ringKey]})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={dashArray}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.2, 0.8, 0.2, 1)' }}
            transform={`rotate(-90 ${center} ${center})`}
          />
          <title>{label}</title>
        </g>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[260px]">
        <div className="space-y-1">
          <div className="font-medium text-teams-foreground">{tooltip.title}</div>
          <div className="text-xs text-teams-foreground-muted">{Math.round(clamped)}%</div>
          <div className="space-y-0.5">
            {tooltip.lines.map((line, idx) => (
              <div key={idx} className="text-xs text-teams-foreground-muted">
                {line}
              </div>
            ))}
          </div>
        </div>
      </TooltipContent>
    </Tooltip>
  );
};

const DealHealthRing: React.FC<DealHealthRingProps> = ({
  segments,
  size = 160,
  strokeWidth = 12,
  onClick,
}) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setAnimate(true), 50);
    return () => window.clearTimeout(id);
  }, []);

  const { center, radii } = useMemo(() => getRingGeometry(size, strokeWidth), [size, strokeWidth]);

  return (
    <div
      className="flex items-center justify-center"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={onClick ? 'Open Deal Health' : undefined}
      onKeyDown={(e) => {
        if (!onClick) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={GRADIENT_ID_BY_RING.outer} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#00E676" />
            <stop offset="55%" stopColor="#00C853" />
            <stop offset="100%" stopColor="#00A843" />
          </linearGradient>
          <linearGradient id={GRADIENT_ID_BY_RING.middle} x1="1" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7DD3FC" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0EA5E9" />
          </linearGradient>
          <linearGradient id={GRADIENT_ID_BY_RING.inner} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF5BC6" />
            <stop offset="55%" stopColor="#FF2DAE" />
            <stop offset="100%" stopColor="#E61E91" />
          </linearGradient>
        </defs>
        <AnimatedArc
          label={segments[0].label}
          ringKey="outer"
          radius={radii[0]}
          center={center}
          strokeWidth={strokeWidth}
          value={segments[0].value}
          animate={animate}
          tooltip={segments[0].tooltip}
          onClick={onClick}
        />
        <AnimatedArc
          label={segments[1].label}
          ringKey="middle"
          radius={radii[1]}
          center={center}
          strokeWidth={strokeWidth}
          value={segments[1].value}
          animate={animate}
          tooltip={segments[1].tooltip}
          onClick={onClick}
        />
        <AnimatedArc
          label={segments[2].label}
          ringKey="inner"
          radius={radii[2]}
          center={center}
          strokeWidth={strokeWidth}
          value={segments[2].value}
          animate={animate}
          tooltip={segments[2].tooltip}
          onClick={onClick}
        />
      </svg>
    </div>
  );
};

export default DealHealthRing;
