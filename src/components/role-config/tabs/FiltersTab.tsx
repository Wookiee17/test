import { useState, useEffect } from "react";
import { Plus, Save, ArrowLeft, LayoutGrid, Pencil, Target, RefreshCw, X, AlertTriangle, Trash2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { API_BASE_URL } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ApiStageItem, OwnershipScope } from "../role-config.data";
import { useRoleFilters } from "../hooks/useRoleFilters";
import LeadStagesCard from "../cards/LeadStagesCard";
import ContactLifecycleCard from "../cards/ContactLifecycleCard";
import FiltersTabSkeleton from "../skeletons/FiltersTabSkeleton";

const OWNERSHIP_SCOPE_OPTIONS: { value: OwnershipScope; label: string }[] = [
  { value: "MyLeads", label: "My Leads" },
  { value: "MyTeamLeads", label: "Team Leads" },
  { value: "MyTeamBookings", label: "Team Bookings" },
  { value: "MyQualifiedLeads", label: "My Qualified Leads" },
  { value: "MyTeamQualifiedLeads", label: "Team Qualified Leads" },
];

// Dot colors for read-only lead stage list
const LEAD_DOT_COLORS: Record<string, string> = {
  new: "bg-blue-400",
  contacted: "bg-sky-400",
  engaged: "bg-emerald-400",
  qualified: "bg-green-400",
  "opportunity-created": "bg-amber-400",
  disqualified: "bg-red-400",
};

// Dot colors for read-only lifecycle stage list
const LIFECYCLE_DOT_COLORS: Record<string, string> = {
  subscriber: "bg-gray-400",
  lead: "bg-blue-400",
  mql: "bg-indigo-400",
  sql: "bg-violet-400",
  opportunity: "bg-emerald-400",
  customer: "bg-green-400",
  evangelist: "bg-amber-400",
};

interface FiltersTabProps {
  roleId: string;
  roleName: string;
}

export default function FiltersTab({ roleId }: FiltersTabProps) {
  const {
    filters,
    selectedFilterId,
    selectedFilter,
    isLoading,
    setSelectedFilterId,
    createFilter,
    updateFilter,
    deleteFilter,
  } = useRoleFilters(roleId);

  // List / Edit mode
  const [mode, setMode] = useState<"list" | "edit">("list");

  // Reset to list mode when role changes
  useEffect(() => {
    setMode("list");
  }, [roleId]);

  // Master stage lists — fetched once on mount for resolving IDs to labels
  const [leadStages, setLeadStages] = useState<ApiStageItem[]>([]);
  const [lifecycleStages, setLifecycleStages] = useState<ApiStageItem[]>([]);
  const [allPipelines, setAllPipelines] = useState<{ id: string; label: string }[]>([]);
  const [allDealStages, setAllDealStages] = useState<{ id: string; label: string; pipelineId: string; displayOrder: number }[]>([]);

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
        setLeadStages(mapped);
      })
      .catch(() => setLeadStages([]));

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
        setLifecycleStages(mapped);
      })
      .catch(() => setLifecycleStages([]));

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

  // ── Edit mode state ───────────────────────────────────────────────
  const [localLeadStageIds, setLocalLeadStageIds] = useState<string[]>([]);
  const [localLifecycleStageIds, setLocalLifecycleStageIds] = useState<string[]>([]);
  const [localDealStageIds, setLocalDealStageIds] = useState<string[]>([]);
  const [enabledPipelineIds, setEnabledPipelineIds] = useState<string[]>([]);
  const [localOwnershipScope, setLocalOwnershipScope] = useState<OwnershipScope>("MyLeads");
  const [filterDirty, setFilterDirty] = useState(false);

  const [isCreating, setIsCreating] = useState(false);
  const [newFilterName, setNewFilterName] = useState("");
  const [deletingFilterId, setDeletingFilterId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync local state whenever the selected filter changes
  useEffect(() => {
    if (selectedFilter) {
      setLocalLeadStageIds(selectedFilter.leadStageIds ?? []);
      setLocalLifecycleStageIds(selectedFilter.lifecycleStageIds ?? []);
      setLocalDealStageIds(selectedFilter.dealStageIds ?? []);
      setLocalOwnershipScope(selectedFilter.ownershipScope ?? "MyLeads");
      setFilterDirty(false);
    }
  }, [selectedFilter?.id]);

  // Initialize enabled pipelines from saved filter + master stage list
  useEffect(() => {
    if (selectedFilter && allDealStages.length > 0) {
      const savedIds = selectedFilter.dealStageIds ?? [];
      const initialEnabled = [
        ...new Set(allDealStages.filter((s) => savedIds.includes(s.id)).map((s) => s.pipelineId)),
      ];
      setEnabledPipelineIds(initialEnabled);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFilter?.id, allDealStages.length]);

  const handleToggleLeadStage = (id: string) => {
    setLocalLeadStageIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setFilterDirty(true);
  };

  const handleToggleLifecycleStage = (id: string) => {
    setLocalLifecycleStageIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setFilterDirty(true);
  };

  const handleToggleDealStage = (id: string) => {
    setLocalDealStageIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setFilterDirty(true);
  };

  const handleTogglePipeline = (pipelineId: string) => {
    const isEnabled = enabledPipelineIds.includes(pipelineId);
    if (isEnabled) {
      const stagesToRemove = allDealStages.filter((s) => s.pipelineId === pipelineId).map((s) => s.id);
      setLocalDealStageIds((prev) => prev.filter((id) => !stagesToRemove.includes(id)));
      setEnabledPipelineIds((prev) => prev.filter((id) => id !== pipelineId));
    } else {
      setEnabledPipelineIds((prev) => [...prev, pipelineId]);
    }
    setFilterDirty(true);
  };

  const handleOwnershipScopeChange = (scope: OwnershipScope) => {
    setLocalOwnershipScope(scope);
    setFilterDirty(true);
  };

  const [isSavingFilter, setIsSavingFilter] = useState(false);

  // Save Filter — AD460506
  const handleSaveFilter = async () => {
    if (!selectedFilter) return;
    setIsSavingFilter(true);
    try {
      // Derive pipelineIds from selected deal stage IDs
      const selectedStages = allDealStages.filter((s) => localDealStageIds.includes(s.id));
      const pipelineIds = [...new Set(selectedStages.map((s) => s.pipelineId))];

      await updateFilter({
        filterId: selectedFilter.id,
        name: selectedFilter.name,
        ownershipScope: localOwnershipScope,
        leadStageIds: localLeadStageIds,
        lifecycleStageIds: localLifecycleStageIds,
        dealStageIds: localDealStageIds,
        pipelineIds,
        includeNoStage: selectedFilter.includeNoStage ?? false,
      });
      setFilterDirty(false);
      setMode("list");
    } catch (e) {
      console.error("Failed to save filter", e);
    } finally {
      setIsSavingFilter(false);
    }
  };

  const handleResetFilter = () => {
    const savedDealIds = selectedFilter?.dealStageIds ?? [];
    setLocalLeadStageIds(selectedFilter?.leadStageIds ?? []);
    setLocalLifecycleStageIds(selectedFilter?.lifecycleStageIds ?? []);
    setLocalDealStageIds(savedDealIds);
    setEnabledPipelineIds([
      ...new Set(allDealStages.filter((s) => savedDealIds.includes(s.id)).map((s) => s.pipelineId)),
    ]);
    setLocalOwnershipScope(selectedFilter?.ownershipScope ?? "MyLeads");
    setFilterDirty(false);
  };

  const handleEnterEdit = () => {
    // Auto-select the default (first) filter when entering edit
    if (filters.length > 0 && !selectedFilterId) {
      setSelectedFilterId(filters[0].id);
    }
    setMode("edit");
  };

  const handleCreateFilter = async () => {
    const name = newFilterName.trim();
    if (!name) return;
    const newId = await createFilter({
      name,
      ownershipScope: "MyLeads",
      leadStageIds: [],
      lifecycleStageIds: [],
      dealStageIds: [],
      pipelineIds: [],
      includeNoStage: false,
    });
    setNewFilterName("");
    setIsCreating(false);
    if (newId) {
      setMode("edit");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingFilterId) return;
    setIsDeleting(true);
    try {
      await deleteFilter(deletingFilterId);
    } finally {
      setIsDeleting(false);
      setDeletingFilterId(null);
    }
  };

  const deletingFilter = deletingFilterId
    ? filters.find((f) => f.id === deletingFilterId)
    : null;

  if (isLoading) return <FiltersTabSkeleton />;

  // ══════════════════════════════════════════════════════════════════
  //  LIST MODE — filter pills + read-only data overview
  // ══════════════════════════════════════════════════════════════════
  if (mode === "list") {
    const viewFilter = selectedFilter ?? filters[0] ?? null;
    const displayLeadStages = (viewFilter?.leadStages ?? []).slice().sort((a, b) => a.displayOrder - b.displayOrder);
    const displayLifecycleStages = (viewFilter?.lifecycleStages ?? []).slice().sort((a, b) => a.displayOrder - b.displayOrder);
    const displayDealStages = viewFilter?.dealStages ?? [];

    return (
      <div>
        {/* Header: Filters title + Edit button */}
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-sm font-semibold flex-1">Filters</h2>
          <button
            onClick={handleEnterEdit}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-teams-icon transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit
          </button>
        </div>

        {/* Filter pills — clickable to switch view */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {filters.map((filter) => {
            const isActive = viewFilter?.id === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => setSelectedFilterId(filter.id)}
                className={cn(
                  "text-xs px-3 py-1.5 rounded-full border transition-colors flex items-center gap-1.5",
                  isActive
                    ? "bg-teams-icon text-white border-teams-icon"
                    : "border-teams-divider bg-teams-hover text-foreground hover:border-teams-icon/50"
                )}
              >
                {filter.name}
                {filter.isDefault && (
                  <span className={cn("text-[10px]", isActive ? "text-white/70" : "text-muted-foreground")}>(Default)</span>
                )}
                {!filter.isDefault && (
                  <span
                    onClick={(e) => { e.stopPropagation(); setDeletingFilterId(filter.id); }}
                    className={cn(
                      "w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors",
                      isActive
                        ? "text-white/60 hover:text-white hover:bg-white/20"
                        : "text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
                    )}
                    title="Delete filter"
                  >
                    <X className="w-2.5 h-2.5" />
                  </span>
                )}
              </button>
            );
          })}
          {isCreating ? (
            <div className="flex items-center gap-1.5">
              <input
                autoFocus
                type="text"
                value={newFilterName}
                onChange={(e) => setNewFilterName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCreateFilter();
                  if (e.key === "Escape") {
                    setIsCreating(false);
                    setNewFilterName("");
                  }
                }}
                placeholder="Filter name…"
                className="h-7 w-28 px-2 text-xs rounded-full bg-teams-input border border-teams-divider focus:outline-none focus:ring-1 focus:ring-teams-icon"
              />
              <Button
                size="sm"
                className="h-7 rounded-full text-xs px-3 bg-teams-icon hover:bg-teams-icon-hover text-white"
                onClick={handleCreateFilter}
              >
                Add
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 rounded-full text-xs px-2"
                onClick={() => { setIsCreating(false); setNewFilterName(""); }}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <button
              onClick={() => setIsCreating(true)}
              className="text-xs px-3 py-1.5 rounded-full border border-dashed border-teams-divider text-muted-foreground hover:border-teams-icon hover:text-teams-icon transition-colors flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          )}
        </div>

        {/* Read-only data from the selected filter */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
          {/* Lead Stages — from handoff config */}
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
                {displayLeadStages.map((stage) => (
                  <div key={stage.id} className="flex items-center gap-2.5">
                    <span className={cn("w-2 h-2 rounded-full shrink-0", LEAD_DOT_COLORS[stage.crmLeadStageId ?? ""] ?? "bg-gray-400")} />
                    <span className="text-xs text-foreground">{stage.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Lifecycle Stages — from handoff config */}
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
                {displayLifecycleStages.map((stage) => (
                  <div key={stage.id} className="flex items-center gap-2.5">
                    <span className={cn("w-2 h-2 rounded-full shrink-0", LIFECYCLE_DOT_COLORS[stage.crmLeadStageId ?? ""] ?? "bg-gray-400")} />
                    <span className="text-xs text-foreground">{stage.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Deal Stages — from handoff config, grouped by pipeline */}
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
                      .map((stage) => (
                        <div key={stage.id} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full shrink-0 bg-muted-foreground/50" />
                          <span className="text-xs text-foreground">{stage.label}</span>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete confirmation modal */}
        {deletingFilterId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={!isDeleting ? () => setDeletingFilterId(null) : undefined}
            />
            <div className="relative z-10 w-full max-w-md mx-4 rounded-2xl border border-teams-divider bg-teams shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-5 border-b border-teams-divider bg-gradient-to-r from-red-500/10 to-transparent">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <h2 className="font-bold text-foreground">Delete Filter</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      This action cannot be undone
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setDeletingFilterId(null)}
                  disabled={isDeleting}
                  className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-teams-hover teams-transition disabled:opacity-50"
                >
                  <X className="w-5 h-5 text-foreground" />
                </button>
              </div>

              {/* Content */}
              <div className="p-5">
                <p className="text-xs text-foreground">
                  Are you sure you want to delete <span className="font-semibold">"{deletingFilter?.name}"</span>?
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  This will permanently remove the filter and its configuration.
                </p>
              </div>

              {/* Footer */}
              <div className="p-5 border-t border-teams-divider bg-teams-hover/30">
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setDeletingFilterId(null)}
                    disabled={isDeleting}
                    className="px-5 py-2.5 text-sm font-medium rounded-xl border border-teams-divider bg-teams hover:bg-teams-hover teams-transition disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmDelete}
                    disabled={isDeleting}
                    className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-red-500 text-white hover:bg-red-600 teams-transition shadow-md hover:shadow-lg disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-4 h-4" />
                        Delete Filter
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ══════════════════════════════════════════════════════════════════
  //  EDIT MODE — selectable filter pills + edit form
  // ══════════════════════════════════════════════════════════════════
  return (
    <div>
      {/* Header: Back + Filters label + Save actions */}
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => { handleResetFilter(); setMode("list"); }}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>
        <span className="text-sm font-semibold flex-1">Editing Filters</span>

        {/* Save actions — only when dirty */}
        {filterDirty && selectedFilter && (
          <Button
            size="sm"
            disabled={isSavingFilter}
            onClick={handleSaveFilter}
            className="bg-teams-icon hover:bg-teams-icon-hover text-white h-7 text-xs px-3"
          >
            <Save className="w-3 h-3 mr-1.5" />
            {isSavingFilter ? "Saving…" : "Save Filter"}
          </Button>
        )}
        {filterDirty && (
          <button
            onClick={() => { handleResetFilter(); }}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            Reset
          </button>
        )}
      </div>

      {/* Filter pills — selectable with delete */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {filters.map((filter) => {
          const isActive = selectedFilterId === filter.id;
          return (
            <span
              key={filter.id}
              className={cn(
                "text-xs rounded-full border transition-colors flex items-center gap-1.5",
                isActive
                  ? "bg-teams-icon text-white border-teams-icon px-3 py-1.5"
                  : "border-teams-divider bg-teams-hover text-foreground px-3 py-1.5"
              )}
            >
              <button
                onClick={() => setSelectedFilterId(filter.id)}
                className="whitespace-nowrap"
              >
                {filter.name}
                {filter.isDefault && (
                  <span className={cn("ml-1 text-[10px]", isActive ? "text-white/70" : "text-muted-foreground")}>
                    (Default)
                  </span>
                )}
              </button>
              {!filter.isDefault && (
                <button
                  onClick={() => setDeletingFilterId(filter.id)}
                  className={cn(
                    "w-3.5 h-3.5 rounded-full flex items-center justify-center transition-colors",
                    isActive
                      ? "text-white/60 hover:text-white hover:bg-white/20"
                      : "text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
                  )}
                  title="Delete filter"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              )}
            </span>
          );
        })}
        {isCreating ? (
          <div className="flex items-center gap-1.5">
            <input
              autoFocus
              type="text"
              value={newFilterName}
              onChange={(e) => setNewFilterName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateFilter();
                if (e.key === "Escape") {
                  setIsCreating(false);
                  setNewFilterName("");
                }
              }}
              placeholder="Filter name…"
              className="h-7 w-28 px-2 text-xs rounded-full bg-teams-input border border-teams-divider focus:outline-none focus:ring-1 focus:ring-teams-icon"
            />
            <Button
              size="sm"
              className="h-7 rounded-full text-xs px-3 bg-teams-icon hover:bg-teams-icon-hover text-white"
              onClick={handleCreateFilter}
            >
              Add
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 rounded-full text-xs px-2"
              onClick={() => { setIsCreating(false); setNewFilterName(""); }}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <button
            onClick={() => setIsCreating(true)}
            className="text-xs px-3 py-1.5 rounded-full border border-dashed border-teams-divider text-muted-foreground hover:border-teams-icon hover:text-teams-icon transition-colors flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            Add
          </button>
        )}
      </div>

      {/* Ownership scope inline selector */}
      <div className="flex items-center gap-3 mb-4 p-3 rounded-lg border border-teams-divider bg-teams-hover">
        <span className="text-xs text-muted-foreground whitespace-nowrap">Ownership scope:</span>
        <div className="flex gap-1.5 flex-wrap">
          {OWNERSHIP_SCOPE_OPTIONS.map((opt) => (
            <button
              key={String(opt.value)}
              onClick={() => handleOwnershipScopeChange(opt.value)}
              className={cn(
                "text-xs px-2.5 py-1 rounded-full border transition-colors",
                localOwnershipScope === opt.value
                  ? "bg-teams-icon text-white border-teams-icon"
                  : "border-teams-divider text-muted-foreground hover:bg-teams-hover"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Stage cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <LeadStagesCard
          stages={leadStages}
          selectedIds={localLeadStageIds}
          onToggle={handleToggleLeadStage}
        />
        <ContactLifecycleCard
          stages={lifecycleStages}
          selectedIds={localLifecycleStageIds}
          onToggle={handleToggleLifecycleStage}
        />
      </div>

      {/* Deal Stages — fetched from A3F7B1C9 + D4E8F2A6 */}
      {(() => {
        const dealStageGroups = allPipelines
          .map((pipeline) => ({
            pipelineId: pipeline.id,
            pipelineLabel: pipeline.label,
            stages: allDealStages.filter((s) => s.pipelineId === pipeline.id),
          }))
          .filter((g) => g.stages.length > 0);

        if (dealStageGroups.length === 0) return null;
        const showToggle = dealStageGroups.length > 1;
        return (
          <div className="rounded-lg border border-teams-divider bg-teams-hover p-4 mt-4">
            <div className="flex items-center gap-2 mb-4">
              <LayoutGrid className="w-4 h-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold">Deal Stages</h3>
            </div>
            <div className="space-y-2">
              {dealStageGroups.map((group) => {
                const isEnabled = enabledPipelineIds.includes(group.pipelineId);
                return (
                  <div key={group.pipelineId} className="rounded-lg border border-teams-divider overflow-hidden">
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
                    {(isEnabled || !showToggle) && group.stages.length > 0 && (
                      <div className="px-4 py-3 border-t border-teams-divider bg-teams grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2">
                        {group.stages.map((stage) => (
                          <label
                            key={stage.id}
                            htmlFor={`filter-deal-${stage.id}`}
                            className="flex items-center gap-2 cursor-pointer group"
                          >
                            <Checkbox
                              id={`filter-deal-${stage.id}`}
                              checked={localDealStageIds.includes(stage.id)}
                              onCheckedChange={() => handleToggleDealStage(stage.id)}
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
        );
      })()}

      {/* Delete confirmation modal (shared with list mode) */}
      {deletingFilterId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={!isDeleting ? () => setDeletingFilterId(null) : undefined}
          />
          <div className="relative z-10 w-full max-w-md mx-4 rounded-2xl border border-teams-divider bg-teams shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-teams-divider bg-gradient-to-r from-red-500/10 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h2 className="font-bold text-foreground">Delete Filter</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">This action cannot be undone</p>
                </div>
              </div>
              <button
                onClick={() => setDeletingFilterId(null)}
                disabled={isDeleting}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-teams-hover teams-transition disabled:opacity-50"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            <div className="p-5">
              <p className="text-xs text-foreground">
                Are you sure you want to delete <span className="font-semibold">"{deletingFilter?.name}"</span>?
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                This will permanently remove the filter and its configuration.
              </p>
            </div>
            <div className="p-5 border-t border-teams-divider bg-teams-hover/30">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeletingFilterId(null)}
                  disabled={isDeleting}
                  className="px-5 py-2.5 text-sm font-medium rounded-xl border border-teams-divider bg-teams hover:bg-teams-hover teams-transition disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={isDeleting}
                  className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-red-500 text-white hover:bg-red-600 teams-transition shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Delete Filter
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
