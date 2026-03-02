import { cn } from "@/lib/utils";
import {
  LEAD_STAGES,
  LIFECYCLE_STAGES,
  HandoffCondition,
} from "../role-config.data";

interface SummaryOverviewCardProps {
  roleName: string;
  selectedLeadStageIds: string[];
  selectedLifecycleStageIds: string[];
  activePipelines: number;
  dealStages: number;
  handoffConditions: HandoffCondition[];
}

export default function SummaryOverviewCard({
  roleName,
  selectedLeadStageIds,
  selectedLifecycleStageIds,
  activePipelines,
  dealStages,
  handoffConditions,
}: SummaryOverviewCardProps) {
  const counts = [
    { label: "Lead Stages", value: selectedLeadStageIds.length, color: "text-teams-icon" },
    { label: "Lifecycle Stages", value: selectedLifecycleStageIds.length, color: "text-emerald-400" },
    { label: "Active Pipelines", value: activePipelines, color: "text-teams-icon" },
    { label: "Deal Stages", value: dealStages, color: "text-amber-400" },
  ];

  const selectedLeadNames = selectedLeadStageIds
    .map((id) => LEAD_STAGES.find((s) => s.id === id)?.name)
    .filter(Boolean);
  const selectedLifecycleNames = selectedLifecycleStageIds
    .map((id) => LIFECYCLE_STAGES.find((s) => s.id === id)?.name)
    .filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Configuration Overview */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Configuration Overview
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {counts.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-teams-divider bg-teams-hover p-4 text-center"
            >
              <p className={cn("text-3xl font-bold", item.color)}>{item.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Filters */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Active Filters for {roleName}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-lg border border-teams-divider bg-teams-hover p-4">
            <h4 className="text-sm font-semibold mb-2">Lead Stages (Visible)</h4>
            <p className="text-sm text-muted-foreground">
              {selectedLeadNames.length > 0
                ? selectedLeadNames.join(", ")
                : "None selected"}
            </p>
          </div>
          <div className="rounded-lg border border-teams-divider bg-teams-hover p-4">
            <h4 className="text-sm font-semibold mb-2">Contact Lifecycle (Visible)</h4>
            <p className="text-sm text-muted-foreground">
              {selectedLifecycleNames.length > 0
                ? selectedLifecycleNames.join(", ")
                : "None selected"}
            </p>
          </div>
        </div>
      </div>

      {/* Handover Rules Summary */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Handover Rules
        </p>
        <div className="rounded-lg border border-teams-divider bg-teams-hover border-l-4 border-l-teams-icon p-4 space-y-3">
          {handoffConditions.map((condition, idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground whitespace-nowrap">
                {condition.label} →
              </span>
              <div className="flex flex-wrap gap-2">
                {condition.stageIds.map((stageId) => {
                  const stages = condition.type === "lead-stage" ? LEAD_STAGES : LIFECYCLE_STAGES;
                  const stage = stages.find((s) => s.id === stageId);
                  return (
                    <span
                      key={stageId}
                      className="text-xs font-medium px-2 py-0.5 rounded-full bg-teams-hover text-teams-icon border border-teams-divider"
                    >
                      {stage?.name ?? stageId}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
