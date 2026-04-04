import React from "react";
import { cn } from "@/lib/utils";
import type { IcpSegmentCard as IcpSegmentCardType } from "@/types/icp";

interface Props {
  card: IcpSegmentCardType;
  isSelected: boolean;
  onClick: () => void;
}

const tierBadge: Record<1 | 2 | 3, string> = {
  1: "bg-green-100 text-green-700",
  2: "bg-amber-100 text-amber-700",
  3: "bg-gray-100 text-muted-foreground",
};

export default function IcpSegmentCard({ card, isSelected, onClick }: Props) {
  const { segment, definitionName, resolvedTier, winRatePct, avgAcvFormatted, avgVelocityFormatted } = card;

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
      {/* Top row: definition name + tier badge */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] text-muted-foreground truncate mr-2 leading-none">
          {definitionName}
        </span>
        <span className={cn(
          "text-[11px] font-medium px-2.5 py-0.5 rounded-full flex-shrink-0",
          tierBadge[resolvedTier] ?? tierBadge[2]
        )}>
          Tier{resolvedTier}
        </span>
      </div>

      {/* Segment name */}
      <div className="text-[15px] font-bold text-foreground leading-snug mb-3">
        {segment.name}
      </div>

      {/* 2 × 2 metrics grid */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        <div>
          <div className="text-[10px] text-muted-foreground mb-0.5">Deals</div>
          <div className="text-sm font-semibold text-foreground">{segment.dealCount}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground mb-0.5">Avg ACV</div>
          <div className="text-sm font-semibold text-foreground">{avgAcvFormatted}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground mb-0.5">Velocity</div>
          <div className="text-sm font-semibold text-foreground">{avgVelocityFormatted}</div>
        </div>
        <div>
          <div className="text-[10px] text-muted-foreground mb-0.5">Win Rate</div>
          <div className="text-sm font-semibold text-foreground">
            {winRatePct !== null ? `${winRatePct}%` : "—"}
          </div>
        </div>
      </div>
    </div>
  );
}
