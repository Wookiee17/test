import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DEFAULT_FILTER_PRESETS } from "../role-config.data";
import LeadStagesCard from "../cards/LeadStagesCard";
import ContactLifecycleCard from "../cards/ContactLifecycleCard";
import DealPipelinesSection from "../cards/DealPipelinesSection";

interface FiltersTabProps {
  roleName: string;
  selectedPresetId: string;
  selectedLeadStageIds: string[];
  selectedLifecycleStageIds: string[];
  onPresetSelect: (presetId: string) => void;
  onToggleLeadStage: (id: string) => void;
  onToggleLifecycleStage: (id: string) => void;
}

export default function FiltersTab({
  roleName,
  selectedPresetId,
  selectedLeadStageIds,
  selectedLifecycleStageIds,
  onPresetSelect,
  onToggleLeadStage,
  onToggleLifecycleStage,
}: FiltersTabProps) {
  return (
    <div>
      {/* Preset buttons */}
      <div className="flex items-center gap-2 mb-5">
        {DEFAULT_FILTER_PRESETS.map((preset) => (
          <Button
            key={preset.id}
            variant={selectedPresetId === preset.id ? "default" : "outline"}
            size="sm"
            onClick={() => onPresetSelect(preset.id)}
            className={cn(
              "rounded-full text-xs",
              selectedPresetId === preset.id
                ? "bg-teams-icon hover:bg-teams-icon-hover text-white border-teams-icon"
                : ""
            )}
          >
            {preset.name}
          </Button>
        ))}
        <Button
          variant="outline"
          size="sm"
          className="rounded-full text-xs text-muted-foreground"
          disabled
        >
          <Plus className="w-3 h-3 mr-1" />
          Add Preset
        </Button>
      </div>

      {/* Two-column grid for stage cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LeadStagesCard
          selectedIds={selectedLeadStageIds}
          onToggle={onToggleLeadStage}
        />
        <ContactLifecycleCard
          selectedIds={selectedLifecycleStageIds}
          onToggle={onToggleLifecycleStage}
        />
      </div>

      {/* Deal Pipelines */}
      <DealPipelinesSection roleName={roleName} />
    </div>
  );
}
