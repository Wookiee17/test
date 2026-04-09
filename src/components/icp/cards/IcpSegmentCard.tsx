import React from "react";
import { cn } from "@/lib/utils";
import type { IcpSimpleSegment } from "@/types/icp";

interface Props {
  segment: IcpSimpleSegment;
  isSelected: boolean;
  onClick: () => void;
}

function winRateColor(pct: number) {
  if (pct >= 80) return "text-green-600";
  if (pct >= 60) return "text-amber-600";
  return "text-red-500";
}

function fmtAcv(value: number) {
  if (value === 0) return "—";
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1_000)}k`;
  return `$${Math.round(value)}`;
}

export default function IcpSegmentCard({ segment, isSelected, onClick }: Props) {
  const winPct = Math.round(segment.winRatePct);

  return (
    <div
      className={cn(
        "cursor-pointer mx-3 my-2 p-4 rounded-lg border teams-transition",
        isSelected
          ? "bg-teams-hover border-teams-divider"
          : "bg-card border-teams-divider hover:bg-teams-hover"
      )}
      onClick={onClick}
    >
      {/* Label badge */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
          {segment.label}
        </span>
      </div>

      {/* Group key (industry name or size band) */}
      <div className="text-[15px] font-bold text-foreground leading-snug mb-3 truncate">
        {segment.groupKey}
      </div>

      {/* 2×2 metrics */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <div>
          <div className="text-[10px] text-muted-foreground mb-0.5">Won</div>
          <div className="text-sm font-semibold text-foreground">{segment.wonCount}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground mb-0.5">Win Rate</div>
          <div className={cn("text-sm font-semibold", winRateColor(winPct))}>
            {winPct}%
          </div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground mb-0.5">Avg ACV</div>
          <div className="text-sm font-semibold text-foreground">{fmtAcv(segment.avgAcv)}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground mb-0.5">Avg Velocity</div>
          <div className="text-sm font-semibold text-foreground">
            {segment.avgVelocityDays > 0 ? `${Math.round(segment.avgVelocityDays)}d` : "—"}
          </div>
        </div>
      </div>
    </div>
  );
}
