import React from "react";
import { cn } from "@/lib/utils";
import type { IcpSegmentCard as IcpSegmentCardType } from "@/types/icp";

interface Props {
  card: IcpSegmentCardType;
  isSelected: boolean;
  onClick: () => void;
}

function TierBadge({ tier }: { tier: 1 | 2 | 3 }) {
  const styles: Record<1 | 2 | 3, string> = {
    1: "bg-green-100 text-green-700",
    2: "bg-amber-100 text-amber-700",
    3: "bg-gray-100 text-gray-500",
  };
  return (
    <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded-full", styles[tier])}>
      T{tier}
    </span>
  );
}

function FitScoreBadge({ pct }: { pct: number | null }) {
  if (pct === null) return null;
  const styles =
    pct > 70
      ? "bg-green-100 text-green-700"
      : pct >= 40
      ? "bg-amber-100 text-amber-700"
      : "bg-red-100 text-red-700";
  return (
    <span className={cn("text-[10px] font-medium px-1.5 py-0.5 rounded-full", styles)}>
      {pct}%
    </span>
  );
}

export default function IcpSegmentCard({ card, isSelected, onClick }: Props) {
  const { segment, definitionName, resolvedTier, winRatePct, avgAcvFormatted, avgVelocityFormatted } = card;

  // Extract industry from firmographicCriteria if present
  const industry = segment.firmographicCriteria
    ? (segment.firmographicCriteria as Record<string, unknown>)["industry"] as string | undefined
    : undefined;

  return (
    <div
      className={cn(
        "group cursor-pointer px-4 py-3 border-b border-teams-divider teams-transition",
        isSelected ? "bg-teams-hover" : "hover:bg-teams-hover"
      )}
      onClick={onClick}
    >
      {/* Definition name (metadata) */}
      <div className="text-[10px] text-muted-foreground mb-0.5 truncate">{definitionName}</div>

      {/* Name + badges row */}
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm font-medium truncate flex-1">{segment.name}</span>
        <TierBadge tier={resolvedTier} />
        <FitScoreBadge pct={winRatePct} />
      </div>

      {/* Industry */}
      {industry && (
        <div className="text-[10px] text-muted-foreground mb-1 truncate">{industry}</div>
      )}

      {/* Metrics row */}
      <div className="flex gap-3 text-xs text-muted-foreground truncate mt-0.5">
        <span>{segment.dealCount} deal{segment.dealCount !== 1 ? "s" : ""}</span>
        <span>{avgAcvFormatted}</span>
        <span>{avgVelocityFormatted}</span>
        {winRatePct !== null && <span>{winRatePct}% win</span>}
      </div>
    </div>
  );
}
