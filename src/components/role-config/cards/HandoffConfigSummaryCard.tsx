import { ArrowRight, Pencil, Target, RefreshCw, LayoutGrid, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { ApiHandoffConfig } from "../role-config.data";

// Dot colors for lead stages (same as FiltersTab)
const LEAD_DOT_COLORS: Record<string, string> = {
  new: "bg-blue-400",
  contacted: "bg-sky-400",
  engaged: "bg-emerald-400",
  qualified: "bg-green-400",
  "opportunity-created": "bg-amber-400",
  disqualified: "bg-red-400",
};

// Dot colors for lifecycle stages (same as FiltersTab)
const LIFECYCLE_DOT_COLORS: Record<string, string> = {
  subscriber: "bg-gray-400",
  lead: "bg-blue-400",
  mql: "bg-indigo-400",
  sql: "bg-violet-400",
  opportunity: "bg-emerald-400",
  customer: "bg-green-400",
  evangelist: "bg-amber-400",
};

interface HandoffConfigSummaryCardProps {
  config: ApiHandoffConfig;
  onEdit: () => void;
}

export default function HandoffConfigSummaryCard({
  config,
  onEdit,
}: HandoffConfigSummaryCardProps) {
  const displayLeadStages = (config.leadStages ?? []).slice().sort((a, b) => a.displayOrder - b.displayOrder);
  const displayLifecycleStages = (config.lifecycleStages ?? []).slice().sort((a, b) => a.displayOrder - b.displayOrder);
  const displayDealStages = config.dealStages ?? [];

  return (
    <div>
      {/* Header: Handover Configuration title + Edit button */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
          <ArrowRight className="w-4 h-4 text-amber-400" />
        </div>
        <h2 className="text-sm font-semibold flex-1">Handover Configuration</h2>
        <button
          onClick={onEdit}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-teams-icon transition-colors"
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>
      </div>

      {/* Stage cards — same layout as FiltersTab list mode */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        {/* Lead Stages */}
        <div className="rounded-lg border border-teams-divider bg-teams-hover p-4">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">Lead Stages</h3>
            <span className="text-xs text-muted-foreground">{displayLeadStages.length}</span>
          </div>
          {displayLeadStages.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No lead stages configured.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {displayLeadStages.map((stage) => {
                const isSelected = config.leadStageIds.includes(stage.id);
                return (
                  <div key={stage.id} className={cn("flex items-center gap-2.5", !isSelected && "opacity-40")}>
                    {isSelected ? (
                      <Check className="w-3 h-3 text-amber-400 shrink-0" />
                    ) : (
                      <span className={cn("w-2 h-2 rounded-full shrink-0", LEAD_DOT_COLORS[stage.crmLeadStageId ?? ""] ?? "bg-gray-400")} />
                    )}
                    <span className="text-xs text-foreground">{stage.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Lifecycle Stages */}
        <div className="rounded-lg border border-teams-divider bg-teams-hover p-4">
          <div className="flex items-center gap-2 mb-3">
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">Lifecycle Stages</h3>
            <span className="text-xs text-muted-foreground">{displayLifecycleStages.length}</span>
          </div>
          {displayLifecycleStages.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No lifecycle stages configured.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {displayLifecycleStages.map((stage) => {
                const isSelected = config.lifecycleStageIds.includes(stage.id);
                return (
                  <div key={stage.id} className={cn("flex items-center gap-2.5", !isSelected && "opacity-40")}>
                    {isSelected ? (
                      <Check className="w-3 h-3 text-teal-400 shrink-0" />
                    ) : (
                      <span className={cn("w-2 h-2 rounded-full shrink-0", LIFECYCLE_DOT_COLORS[stage.crmLeadStageId ?? ""] ?? "bg-gray-400")} />
                    )}
                    <span className="text-xs text-foreground">{stage.label}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Deal Stages — grouped by pipeline */}
      <div className="rounded-lg border border-teams-divider bg-teams-hover p-4">
        <div className="flex items-center gap-2 mb-3">
          <LayoutGrid className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Deal Stages</h3>
          <span className="text-xs text-muted-foreground">{displayDealStages.length} pipeline{displayDealStages.length !== 1 ? "s" : ""}</span>
        </div>
        {displayDealStages.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">No deal stages configured.</p>
        ) : (
          <div className="space-y-3">
            {displayDealStages.map((group) => (
              <div key={group.pipelineId} className="rounded-md border border-teams-divider bg-teams overflow-hidden">
                <div className="flex items-center gap-2 px-3 py-2 bg-teams-hover/50">
                  <span className="w-2 h-2 rounded-full shrink-0 bg-green-500" />
                  <span className="text-xs font-medium flex-1">{group.pipelineLabel}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {group.stages.length} stage{group.stages.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="px-3 py-2 flex flex-wrap gap-x-4 gap-y-1.5">
                  {group.stages
                    .slice()
                    .sort((a, b) => a.displayOrder - b.displayOrder)
                    .map((stage) => {
                      const isSelected = config.dealStageIds.includes(stage.id);
                      return (
                        <div key={stage.id} className={cn("flex items-center gap-2", !isSelected && "opacity-40")}>
                          {isSelected ? (
                            <Check className="w-3 h-3 text-purple-400 shrink-0" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-muted-foreground/50" />
                          )}
                          <span className="text-xs text-foreground">{stage.label}</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
