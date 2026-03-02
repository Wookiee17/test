import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ApiDealStageGroup, ApiStageItem } from "../role-config.data";

interface HandoffConfigCardProps {
  roleName: string;
  leadStages: ApiStageItem[];
  lifecycleStages: ApiStageItem[];
  dealStages: ApiDealStageGroup[];
  selectedLeadStageIds: string[];
  selectedLifecycleStageIds: string[];
  selectedDealStageIds: string[];
  onToggleLeadStage: (id: string) => void;
  onToggleLifecycleStage: (id: string) => void;
  onToggleDealStage: (id: string) => void;
}

function StageCheckbox({
  stage,
  checked,
  onToggle,
}: {
  stage: ApiStageItem;
  checked: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <label
      className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-teams/50 cursor-pointer group"
      onClick={() => onToggle(stage.id)}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onToggle(stage.id)}
        className="w-4 h-4 rounded border-teams-divider accent-teams-icon cursor-pointer"
        onClick={(e) => e.stopPropagation()}
      />
      <span className="text-sm">{stage.label}</span>
    </label>
  );
}

export default function HandoffConfigCard({
  roleName,
  leadStages,
  lifecycleStages,
  dealStages,
  selectedLeadStageIds,
  selectedLifecycleStageIds,
  selectedDealStageIds,
  onToggleLeadStage,
  onToggleLifecycleStage,
  onToggleDealStage,
}: HandoffConfigCardProps) {
  const hasAnyStages =
    leadStages.length > 0 || lifecycleStages.length > 0 || dealStages.length > 0;

  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover border-l-4 border-l-teams-icon p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-teams-hover flex items-center justify-center">
          <ArrowRight className="w-4 h-4 text-teams-icon" />
        </div>
        <h3 className="text-sm font-semibold">Handover Configuration</h3>
      </div>

      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-3">
        Select stages that trigger handover (lead exits this role's view)
      </p>

      {!hasAnyStages && (
        <p className="text-sm text-muted-foreground italic">No stages configured for this role.</p>
      )}

      <div className="space-y-4">
        {/* Lead Stages */}
        {leadStages.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1 px-2.5">Lead Stage</p>
            <div className={cn("rounded-lg bg-teams/50 divide-y divide-teams-divider/50")}>
              {leadStages
                .slice()
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((stage) => (
                  <StageCheckbox
                    key={stage.id}
                    stage={stage}
                    checked={selectedLeadStageIds.includes(stage.id)}
                    onToggle={onToggleLeadStage}
                  />
                ))}
            </div>
          </div>
        )}

        {/* Lifecycle Stages */}
        {lifecycleStages.length > 0 && (
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-1 px-2.5">
              Contact Lifecycle
            </p>
            <div className="rounded-lg bg-teams/50 divide-y divide-teams-divider/50">
              {lifecycleStages
                .slice()
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((stage) => (
                  <StageCheckbox
                    key={stage.id}
                    stage={stage}
                    checked={selectedLifecycleStageIds.includes(stage.id)}
                    onToggle={onToggleLifecycleStage}
                  />
                ))}
            </div>
          </div>
        )}

        {/* Deal Stages grouped by pipeline */}
        {dealStages.map((group) => (
          <div key={group.pipelineId}>
            <p className="text-xs font-medium text-muted-foreground mb-1 px-2.5">
              {group.pipelineLabel}
            </p>
            <div className="rounded-lg bg-teams/50 divide-y divide-teams-divider/50">
              {group.stages
                .slice()
                .sort((a, b) => a.displayOrder - b.displayOrder)
                .map((stage) => (
                  <StageCheckbox
                    key={stage.id}
                    stage={stage}
                    checked={selectedDealStageIds.includes(stage.id)}
                    onToggle={onToggleDealStage}
                  />
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
