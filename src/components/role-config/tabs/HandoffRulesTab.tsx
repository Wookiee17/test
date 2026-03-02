import { useEffect, useState, useCallback } from "react";
import { AlertTriangle, RefreshCw, Save, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { API_BASE_URL, cn } from "@/lib/utils";
import { ApiHandoffConfig, ApiStageItem } from "../role-config.data";
import LeadStagesCard from "../cards/LeadStagesCard";
import ContactLifecycleCard from "../cards/ContactLifecycleCard";
import HandoffConfigSummaryCard from "../cards/HandoffConfigSummaryCard";
import HandoffConfigSkeleton from "../skeletons/HandoffConfigSkeleton";

type ViewMode = "editor" | "summary";

interface HandoffRulesTabProps {
  roleId: string;
  roleName: string;
  config: ApiHandoffConfig | null;
  isLoading: boolean;
  isSaving: boolean;
  isDirty: boolean;
  hasFetchError: boolean;
  localLeadStageIds: string[];
  localLifecycleStageIds: string[];
  localDealStageIds: string[];
  onToggleLeadStage: (id: string) => void;
  onToggleLifecycleStage: (id: string) => void;
  onToggleDealStage: (id: string) => void;
  onSave: () => Promise<void>;
  onRetry: () => void;
  onReset: () => void;
}

export default function HandoffRulesTab({
  config,
  isLoading,
  isSaving,
  isDirty,
  hasFetchError,
  localLeadStageIds,
  localLifecycleStageIds,
  localDealStageIds,
  onToggleLeadStage,
  onToggleLifecycleStage,
  onToggleDealStage,
  onSave,
  onRetry,
}: HandoffRulesTabProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("editor");

  // Fetch ALL available lead + lifecycle stages (same endpoints as FiltersTab)
  const [allLeadStages, setAllLeadStages] = useState<ApiStageItem[]>([]);
  const [allLifecycleStages, setAllLifecycleStages] = useState<ApiStageItem[]>([]);

  // Fetch ALL pipelines + deal stages from master endpoints
  const [allPipelines, setAllPipelines] = useState<{ id: string; label: string }[]>([]);
  const [allDealStages, setAllDealStages] = useState<{ id: string; label: string; pipelineId: string; displayOrder: number }[]>([]);

  // Track which pipelines have their toggle ON
  const [enabledPipelineIds, setEnabledPipelineIds] = useState<string[]>([]);

  useEffect(() => {
    const headers = { authToken: localStorage.getItem("authToken") || "" };

    fetch(`${API_BASE_URL}/C5F9A2E1`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: any[]) => {
        const mapped: ApiStageItem[] = data
          .filter((s) => s.isActive !== false)
          .map((s) => ({
            id: s.id,
            crmLeadStageId: s.crmStageId || s.crmLeadStageId,
            label: s.label || s.name || "",
            displayOrder: s.displayOrder ?? 0,
          }))
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setAllLeadStages(mapped);
      })
      .catch(() => setAllLeadStages([]));

    fetch(`${API_BASE_URL}/B7D3E4F8`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: any[]) => {
        const mapped: ApiStageItem[] = data
          .filter((s) => s.isActive !== false)
          .map((s) => ({
            id: s.id,
            crmLeadStageId: s.crmStageId || s.crmLeadStageId,
            label: s.label || s.name || "",
            displayOrder: s.displayOrder ?? 0,
          }))
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setAllLifecycleStages(mapped);
      })
      .catch(() => setAllLifecycleStages([]));

    fetch(`${API_BASE_URL}/A3F7B1C9`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: any[]) =>
        setAllPipelines(data.map((p) => ({ id: p.id, label: p.label || p.name || "" })))
      )
      .catch(() => setAllPipelines([]));

    fetch(`${API_BASE_URL}/D4E8F2A6`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: any[]) =>
        setAllDealStages(
          data
            .filter((s) => s.isActive !== false)
            .map((s) => ({
              id: s.id,
              label: s.label || s.name || "",
              pipelineId: s.pipelineId || "",
              displayOrder: s.displayOrder ?? 0,
            }))
            .sort((a, b) => a.displayOrder - b.displayOrder)
        )
      )
      .catch(() => setAllDealStages([]));
  }, []);

  // Initialize enabled pipelines from saved config whenever config or stages load
  useEffect(() => {
    if (config !== null && allDealStages.length > 0) {
      const savedIds = config.dealStageIds ?? [];
      const initialEnabled = [
        ...new Set(allDealStages.filter((s) => savedIds.includes(s.id)).map((s) => s.pipelineId)),
      ];
      setEnabledPipelineIds(initialEnabled);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config, allDealStages.length]);

  const handleTogglePipeline = useCallback(
    (pipelineId: string) => {
      const isEnabled = enabledPipelineIds.includes(pipelineId);
      if (isEnabled) {
        // Deselect all stages for this pipeline
        allDealStages
          .filter((s) => s.pipelineId === pipelineId && localDealStageIds.includes(s.id))
          .forEach((s) => onToggleDealStage(s.id));
        setEnabledPipelineIds((prev) => prev.filter((id) => id !== pipelineId));
      } else {
        setEnabledPipelineIds((prev) => [...prev, pipelineId]);
      }
    },
    [enabledPipelineIds, allDealStages, localDealStageIds, onToggleDealStage]
  );

  // Switch to summary when config loads and no unsaved edits
  useEffect(() => {
    if (config !== null && !isDirty) {
      setViewMode("summary");
    }
  }, [config, isDirty]);

  // Loading state
  if (isLoading) {
    return <HandoffConfigSkeleton />;
  }

  // Inline error state
  if (hasFetchError) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-medium text-destructive">
            Failed to load handover configuration
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            An error occurred while fetching the handover config. Please try again.
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          onClick={onRetry}
          className="shrink-0 border-destructive/40 text-destructive hover:bg-destructive/10"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Retry
        </Button>
      </div>
    );
  }

  // Summary mode
  if (viewMode === "summary" && config !== null) {
    return (
      <HandoffConfigSummaryCard
        config={config}
        onEdit={() => setViewMode("editor")}
      />
    );
  }

  // Use master stage lists, fall back to config stages
  const editorLeadStages = allLeadStages.length > 0 ? allLeadStages : (config?.leadStages ?? []);
  const editorLifecycleStages = allLifecycleStages.length > 0 ? allLifecycleStages : (config?.lifecycleStages ?? []);

  // Build deal stage groups from master pipeline + stage lists
  const dealStageGroups = allPipelines
    .map((pipeline) => ({
      pipelineId: pipeline.id,
      pipelineLabel: pipeline.label,
      stages: allDealStages.filter((s) => s.pipelineId === pipeline.id),
    }))
    .filter((g) => g.stages.length > 0);

  // Editor mode
  return (
    <div>
      {/* Save button — uses localDealStageIds already tracked in useHandoffConfig */}
      <div className="flex justify-end mb-4">
        <Button
          size="sm"
          onClick={() => onSave()}
          disabled={isSaving || !isDirty}
          className="bg-teams-icon hover:bg-teams-icon-hover text-white"
        >
          <Save className="w-3.5 h-3.5 mr-1.5" />
          {isSaving ? "Saving…" : "Save Handover Config"}
        </Button>
      </div>

      {/* Lead + Lifecycle stage cards — same 2-column grid as FiltersTab */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LeadStagesCard
          stages={editorLeadStages}
          selectedIds={localLeadStageIds}
          onToggle={onToggleLeadStage}
        />
        <ContactLifecycleCard
          stages={editorLifecycleStages}
          selectedIds={localLifecycleStageIds}
          onToggle={onToggleLifecycleStage}
        />
      </div>

      {/* Deal Stages — fetched from A3F7B1C9 + D4E8F2A6, saved via AD460502 */}
      {dealStageGroups.length > 0 && (
        <div className="rounded-lg border border-teams-divider bg-teams-hover p-4 mt-4">
          <div className="flex items-center gap-2 mb-4">
            <LayoutGrid className="w-4 h-4 text-muted-foreground" />
            <h3 className="text-sm font-semibold">Deal Stages</h3>
          </div>
          <div className="space-y-2">
            {dealStageGroups.map((group) => {
              const isEnabled = enabledPipelineIds.includes(group.pipelineId);
              const showToggle = dealStageGroups.length > 1;
              return (
                <div key={group.pipelineId} className="rounded-lg border border-teams-divider overflow-hidden">
                  {/* Pipeline header */}
                  <div className={cn("flex items-center gap-3 px-4 py-3", isEnabled ? "bg-teams-hover" : "bg-teams")}>
                    {showToggle && (
                      <button
                        onClick={() => handleTogglePipeline(group.pipelineId)}
                        className={cn(
                          "relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none",
                          isEnabled ? "bg-teams-icon" : "bg-muted"
                        )}
                        aria-label={isEnabled ? "Disable pipeline" : "Enable pipeline"}
                      >
                        <span
                          className={cn(
                            "pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transform transition-transform",
                            isEnabled ? "translate-x-4" : "translate-x-0"
                          )}
                        />
                      </button>
                    )}
                    <span className="flex-1 text-sm font-medium">{group.pipelineLabel}</span>
                  </div>
                  {/* Stage checkboxes — shown when enabled (or always if single pipeline) */}
                  {(isEnabled || !showToggle) && group.stages.length > 0 && (
                    <div className="px-4 py-3 border-t border-teams-divider bg-teams grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                      {group.stages.map((stage) => (
                        <label
                          key={stage.id}
                          htmlFor={`deal-${stage.id}`}
                          className="flex items-center gap-2 cursor-pointer group"
                        >
                          <Checkbox
                            id={`deal-${stage.id}`}
                            checked={localDealStageIds.includes(stage.id)}
                            onCheckedChange={() => onToggleDealStage(stage.id)}
                          />
                          <span className="text-xs text-foreground group-hover:text-teams-icon transition-colors truncate">
                            {stage.label}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
