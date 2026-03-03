import { useState, useEffect } from "react";
import { LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { PipelineRecord, RoleStageConfig } from "../../roles/roles.data";
import { useRoleStageConfigs, UpsertRoleStageConfigPayload, DealStageItem } from "../hooks/useRoleStageConfigs";

export type DealPipelineActions = { save: () => void; reset: () => void; getSelectedStageIds: () => string[] };

interface DealPipelinesSectionProps {
  roleId: string;
  onDirtyChange?: (isDirty: boolean) => void;
  actionsRef?: React.MutableRefObject<DealPipelineActions | null>;
}

// Per-pipeline local state tracked at section level
type PipelineLocalState = {
  enabled: boolean;
  stageIds: string[];
};

function getSavedState(config: RoleStageConfig | undefined): PipelineLocalState {
  return {
    enabled: !!config,
    stageIds: config?.AccessibleStageIds
      ? config.AccessibleStageIds.split(",").filter(Boolean)
      : [],
  };
}

function isPipelineDirty(
  local: PipelineLocalState | undefined,
  config: RoleStageConfig | undefined
): boolean {
  if (!local) return false;
  const saved = getSavedState(config);
  return (
    local.enabled !== saved.enabled ||
    JSON.stringify([...local.stageIds].sort()) !==
      JSON.stringify([...saved.stageIds].sort())
  );
}

// ─── PipelineRow ──────────────────────────────────────────────────────────────

interface PipelineRowProps {
  pipeline: PipelineRecord;
  localState: PipelineLocalState;
  pipelineStages: DealStageItem[];
  onToggle: (pipelineId: string) => void;
  onStageToggle: (pipelineId: string, stageId: string) => void;
}

function PipelineRow({
  pipeline,
  localState,
  pipelineStages,
  onToggle,
  onStageToggle,
}: PipelineRowProps) {
  return (
    <div className="rounded-lg border border-teams-divider overflow-hidden">
      {/* Pipeline header row */}
      <div
        className={cn(
          "flex items-center gap-3 px-4 py-3",
          localState.enabled ? "bg-teams-hover" : "bg-teams"
        )}
      >
        <button
          onClick={() => onToggle(pipeline.id)}
          className={cn(
            "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none",
            localState.enabled ? "bg-teams-icon" : "bg-muted"
          )}
          aria-label={localState.enabled ? "Disable pipeline" : "Enable pipeline"}
        >
          <span
            className={cn(
              "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform",
              localState.enabled ? "translate-x-4" : "translate-x-0"
            )}
          />
        </button>

        <span className="flex-1 text-sm font-medium">{pipeline.name}</span>
      </div>

      {/* Expanded stage list — shown when pipeline is enabled */}
      {localState.enabled && pipelineStages.length > 0 && (
        <div className="px-4 py-3 border-t border-teams-divider bg-teams grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
          {pipelineStages.map((stage) => (
            <label key={stage.id} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={localState.stageIds.includes(stage.id)}
                onChange={() => onStageToggle(pipeline.id, stage.id)}
                className="h-3.5 w-3.5 rounded border-teams-divider accent-teams-icon cursor-pointer"
              />
              <span className="text-xs text-foreground group-hover:text-teams-icon transition-colors truncate">
                {stage.label}
              </span>
            </label>
          ))}
        </div>
      )}

      {localState.enabled && pipelineStages.length === 0 && (
        <div className="px-4 py-2 border-t border-teams-divider bg-teams">
          <p className="text-xs text-muted-foreground italic">No stages for this pipeline.</p>
        </div>
      )}
    </div>
  );
}

// ─── DealPipelinesSection ─────────────────────────────────────────────────────

export default function DealPipelinesSection({ roleId, onDirtyChange, actionsRef }: DealPipelinesSectionProps) {
  const { configs, pipelines, stages, isLoading, isSaving, upsertConfig, deleteConfig } =
    useRoleStageConfigs(roleId);

  // All pipeline local states managed here
  const [localStates, setLocalStates] = useState<Record<string, PipelineLocalState>>({});

  // Sync local states when configs or pipelines load/change
  useEffect(() => {
    setLocalStates((prev) => {
      const next: Record<string, PipelineLocalState> = {};
      pipelines.forEach((p) => {
        const config = configs.find((c) => c.PipelineId === p.id);
        // If we already have local state for this pipeline, keep it; otherwise init from config
        next[p.id] = prev[p.id] ?? getSavedState(config);
      });
      return next;
    });
  }, [configs, pipelines]);

  const anyDirty = pipelines.some((p) =>
    isPipelineDirty(localStates[p.id], configs.find((c) => c.PipelineId === p.id))
  );

  // Notify parent of dirty state
  useEffect(() => {
    onDirtyChange?.(anyDirty);
  }, [anyDirty]);

  const getSelectedStageIds = (): string[] => {
    const allIds: string[] = [];
    pipelines.forEach((p) => {
      const local = localStates[p.id];
      if (local?.enabled) {
        allIds.push(...local.stageIds);
      }
    });
    return allIds;
  };

  // Keep actionsRef current
  useEffect(() => {
    if (actionsRef) {
      actionsRef.current = { save: handleSaveAll, reset: handleResetAll, getSelectedStageIds };
    }
  });

  const handleToggle = (pipelineId: string) => {
    setLocalStates((prev) => ({
      ...prev,
      [pipelineId]: { ...prev[pipelineId], enabled: !prev[pipelineId]?.enabled },
    }));
  };

  const handleStageToggle = (pipelineId: string, stageId: string) => {
    setLocalStates((prev) => {
      const current = prev[pipelineId]?.stageIds ?? [];
      return {
        ...prev,
        [pipelineId]: {
          ...prev[pipelineId],
          stageIds: current.includes(stageId)
            ? current.filter((x) => x !== stageId)
            : [...current, stageId],
        },
      };
    });
  };

  const handleSaveAll = async () => {
    const dirtyPipelines = pipelines.filter((p) =>
      isPipelineDirty(localStates[p.id], configs.find((c) => c.PipelineId === p.id))
    );
    for (const pipeline of dirtyPipelines) {
      const local = localStates[pipeline.id];
      if (local?.enabled) {
        await upsertConfig({
          RoleId: roleId,
          PipelineId: pipeline.id,
          StartStageId: "",
          IncludeNoStage: false,
          AccessibleStageIds: local.stageIds.join(","),
          HandoffStageIds: "",
        });
      } else {
        const config = configs.find((c) => c.PipelineId === pipeline.id);
        if (config) await deleteConfig(pipeline.id);
      }
    }
  };

  const handleResetAll = () => {
    setLocalStates(() => {
      const reset: Record<string, PipelineLocalState> = {};
      pipelines.forEach((p) => {
        reset[p.id] = getSavedState(configs.find((c) => c.PipelineId === p.id));
      });
      return reset;
    });
  };

  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover p-4 mt-4">
      {/* Section header */}
      <div className="flex items-center gap-2 mb-4">
        <LayoutGrid className="w-4 h-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">Deal Pipelines</h3>
        {!isLoading && pipelines.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {configs.length}/{pipelines.length} enabled
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-11 w-full rounded-lg" />
          ))}
        </div>
      ) : pipelines.length === 0 ? (
        <p className="text-sm text-muted-foreground italic">No pipelines available.</p>
      ) : (
        <div className="space-y-2">
          {pipelines.map((pipeline) => (
            <PipelineRow
              key={pipeline.id}
              pipeline={pipeline}
              localState={localStates[pipeline.id] ?? { enabled: false, stageIds: [] }}
              pipelineStages={stages.filter((s) => s.pipelineId === pipeline.id)}
              onToggle={handleToggle}
              onStageToggle={handleStageToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
}
