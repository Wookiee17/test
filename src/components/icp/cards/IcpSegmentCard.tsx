import React from "react";
import { cn } from "@/lib/utils";
import type { IcpSegmentCard as IcpSegmentCardType } from "@/types/icp";

interface Props {
  card: IcpSegmentCardType;
  isSelected: boolean;
  onClick: () => void;
}

const tierStyles: Record<1 | 2 | 3, { badge: string; border: string; selectedBorder: string }> = {
  1: {
    badge: "bg-green-50 text-green-700 border border-green-200",
    border: "border-gray-200 dark:border-gray-700",
    selectedBorder: "border-green-400 dark:border-green-500",
  },
  2: {
    badge: "bg-amber-50 text-amber-700 border border-amber-200",
    border: "border-gray-200 dark:border-gray-700",
    selectedBorder: "border-amber-400 dark:border-amber-500",
  },
  3: {
    badge: "bg-gray-100 text-gray-500 border border-gray-200",
    border: "border-gray-200 dark:border-gray-700",
    selectedBorder: "border-gray-400 dark:border-gray-500",
  },
};

export default function IcpSegmentCard({ card, isSelected, onClick }: Props) {
  const { segment, definitionName, resolvedTier, winRatePct, avgAcvFormatted, avgVelocityFormatted } = card;
  const tc = tierStyles[resolvedTier] ?? tierStyles[2];

  return (
    <div
      className={cn(
        "cursor-pointer mx-3 my-2 p-4 rounded-xl border bg-white dark:bg-gray-900/60 transition-all duration-150",
        isSelected
          ? cn(tc.selectedBorder, "shadow-sm")
          : cn(tc.border, "hover:shadow-sm hover:border-gray-300 dark:hover:border-gray-500")
      )}
      onClick={onClick}
    >
      {/* Top row: definition name + tier badge */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] text-muted-foreground truncate mr-2">{definitionName}</span>
        <span className={cn("text-[11px] font-medium px-2.5 py-0.5 rounded-full flex-shrink-0", tc.badge)}>
          Tier{resolvedTier}
        </span>
      </div>

      {/* Segment name */}
      <div className="text-[15px] font-bold text-foreground leading-snug mb-3">
        {segment.name}
      </div>

      {/* 2×2 metrics grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
        <div>
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">Deals</div>
          <div className="text-sm font-semibold text-foreground">{segment.dealCount}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">Avg ACV</div>
          <div className="text-sm font-semibold text-foreground">{avgAcvFormatted}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">Velocity</div>
          <div className="text-sm font-semibold text-foreground">{avgVelocityFormatted}</div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-0.5">Win Rate</div>
          <div className="text-sm font-semibold text-foreground">
            {winRatePct !== null ? `${winRatePct}%` : "—"}
          </div>
        </div>
      </div>
    </div>
  );
}
