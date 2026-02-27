import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApiDealStageGroup, ApiHandoffConfig, ApiStageItem } from "../role-config.data";
import HandoffConfigCard from "../cards/HandoffConfigCard";
import EntityRelationshipsCard from "../cards/EntityRelationshipsCard";
import HandoffConfigSkeleton from "../skeletons/HandoffConfigSkeleton";

interface HandoffRulesTabProps {
  roleName: string;
  config: ApiHandoffConfig | null;
  isLoading: boolean;
  isSaving: boolean;
  isDirty: boolean;
  localLeadStageIds: string[];
  localLifecycleStageIds: string[];
  localDealStageIds: string[];
  onToggleLeadStage: (id: string) => void;
  onToggleLifecycleStage: (id: string) => void;
  onToggleDealStage: (id: string) => void;
  onSave: () => Promise<void>;
}

export default function HandoffRulesTab({
  roleName,
  config,
  isLoading,
  isSaving,
  isDirty,
  localLeadStageIds,
  localLifecycleStageIds,
  localDealStageIds,
  onToggleLeadStage,
  onToggleLifecycleStage,
  onToggleDealStage,
  onSave,
}: HandoffRulesTabProps) {
  return (
    <div>
      {/* Save button — shown only when dirty */}
      {isDirty && (
        <div className="flex justify-end mb-4">
          <Button
            size="sm"
            onClick={onSave}
            disabled={isSaving}
            className="bg-teams-icon hover:bg-teams-icon-hover text-white"
          >
            <Save className="w-3.5 h-3.5 mr-1.5" />
            {isSaving ? "Saving…" : "Save Handoff Config"}
          </Button>
        </div>
      )}

      {isLoading ? (
        <HandoffConfigSkeleton />
      ) : (
        <HandoffConfigCard
          roleName={roleName}
          leadStages={config?.leadStages ?? []}
          lifecycleStages={config?.lifecycleStages ?? []}
          dealStages={config?.dealStages ?? []}
          selectedLeadStageIds={localLeadStageIds}
          selectedLifecycleStageIds={localLifecycleStageIds}
          selectedDealStageIds={localDealStageIds}
          onToggleLeadStage={onToggleLeadStage}
          onToggleLifecycleStage={onToggleLifecycleStage}
          onToggleDealStage={onToggleDealStage}
        />
      )}

      <EntityRelationshipsCard />
    </div>
  );
}
