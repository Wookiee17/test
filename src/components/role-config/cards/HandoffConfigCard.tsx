import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  HandoffCondition,
  HANDOFF_DESCRIPTIONS,
  LEAD_STAGES,
  LIFECYCLE_STAGES,
} from "../role-config.data";

interface HandoffConfigCardProps {
  roleName: string;
  conditions: HandoffCondition[];
}

const BADGE_COLORS: Record<string, string> = {
  "opportunity-created": "bg-amber-500/20 text-amber-300 border-amber-500/30",
  qualified: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  opportunity: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  customer: "bg-teams-hover text-teams-icon border-teams-divider",
  evangelist: "bg-amber-500/20 text-amber-300 border-amber-500/30",
};

function getStageName(stageId: string, type: "lead-stage" | "lifecycle"): string {
  if (type === "lead-stage") {
    return LEAD_STAGES.find((s) => s.id === stageId)?.name ?? stageId;
  }
  return LIFECYCLE_STAGES.find((s) => s.id === stageId)?.name ?? stageId;
}

function getBadgeColor(stageId: string): string {
  return BADGE_COLORS[stageId] ?? "bg-gray-500/20 text-gray-300 border-gray-500/30";
}

export default function HandoffConfigCard({
  roleName,
  conditions,
}: HandoffConfigCardProps) {
  const description = HANDOFF_DESCRIPTIONS[roleName] ?? HANDOFF_DESCRIPTIONS["SDR"];

  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover border-l-4 border-l-teams-icon p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-teams-hover flex items-center justify-center">
          <ArrowRight className="w-4 h-4 text-teams-icon" />
        </div>
        <h3 className="text-sm font-semibold">Handoff Configuration</h3>
      </div>

      {/* Description */}
      <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
        {description}
      </p>

      {/* Conditions */}
      <div className="space-y-1">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          When these conditions are met, the lead exits this role's view
        </p>

        <div className="space-y-3">
          {conditions.map((condition, idx) => (
            <div
              key={idx}
              className="flex items-center gap-3 p-3 rounded-lg bg-teams/50"
            >
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {condition.label} →
              </span>
              <div className="flex flex-wrap gap-2">
                {condition.stageIds.map((stageId) => (
                  <span
                    key={stageId}
                    className={cn(
                      "text-xs font-medium px-2.5 py-1 rounded-full border",
                      getBadgeColor(stageId)
                    )}
                  >
                    {getStageName(stageId, condition.type)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
