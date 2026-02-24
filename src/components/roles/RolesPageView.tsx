import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { trackEvent, trackPageView } from "@/utils/tracking";
import { useRolesUrlState } from "@/hooks/useRolesUrlState";
import { API_BASE_URL } from "@/lib/utils";
import {
  PipelineRecord,
  RoleRecord,
  RoleStatus,
  StageRecord,
  RoleStageConfig,
} from "./roles.data";

import RoleListSimple, { HandoverFilter } from "./RoleListSimple";
import RoleDetailView, { RoleFormState, AvailableRole } from "./RoleDetailView";

const defaultRoleFormState: RoleFormState = {
  roleId: "",
  name: "",
  pipelineId: "",
  startStageId: "",
  includeNoStage: false,
  allDealStagesIds: [],
  handoffStageIds: [],
};

export default function RolesPageView() {
  const { state: urlState, setState: setUrlState } = useRolesUrlState();
  const [roles, setRoles] = useState<RoleRecord[]>([]);

  // API State
  const [pipelines, setPipelines] = useState<PipelineRecord[]>([]);
  const [stages, setStages] = useState<StageRecord[]>([]);
  const [allConfigs, setAllConfigs] = useState<RoleStageConfig[]>([]);
  const [availableRoles, setAvailableRoles] = useState<AvailableRole[]>([]);

  // Role Mapping Card Config State
  const [configForm, setConfigForm] = useState<RoleStageConfig>({
    RoleId: "",
    PipelineId: "",
    StartStageId: "",
    IncludeNoStage: false,
    AccessibleStageIds: "",
    HandoffStageIds: "",
  });

  // Panel / modal state
  const [panelMode, setPanelMode] = useState<"view" | "add" | "edit">("view");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<RoleRecord | null>(null);

  const [roleForm, setRoleForm] = useState<RoleFormState>(defaultRoleFormState);
  const [isSaving, setIsSaving] = useState(false);
  const roleNameMapRef = useRef<Map<string, string>>(new Map());

  const [selectedRoleId, setSelectedRoleId] = useState<string>(urlState.roleId);

  // --- API FETCHING ---
  useEffect(() => {
    trackPageView("Roles");
    fetchPipelines();
    fetchStages();
    fetchRolesAndConfigs();
  }, []);

  const fetchRoleNames = async (): Promise<Map<string, string>> => {
    try {
      const res = await fetch(`${API_BASE_URL}/F20F055F`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        const map = new Map<string, string>();
        const rolesList: AvailableRole[] = [];
        if (Array.isArray(data)) {
          data.forEach((r: any) => {
            if (r.id && r.name) {
              map.set(r.id, r.name);
              rolesList.push({ id: r.id, name: r.name });
            }
          });
        }
        setAvailableRoles(rolesList);
        return map;
      }
    } catch (e) {
      console.error("Failed to fetch role names", e);
    }
    return new Map();
  };

  const fetchRolesAndConfigs = async () => {
    const roleNameMap = await fetchRoleNames();
    roleNameMapRef.current = roleNameMap;
    await fetchAllConfigs(roleNameMap);
  };

  const fetchPipelines = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/A3F7B1C9`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        const mappedPipelines: PipelineRecord[] = data.map((p: any) => ({
          id: p.id,
          name: p.label || p.name || "Unknown Pipeline",
          stageCount: 0,
          roleIds: [],
          description: "",
        }));
        setPipelines(mappedPipelines);
      }
    } catch (e) {
      console.error("Failed to fetch pipelines", e);
    }
  };

  const fetchStages = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/D4E8F2A6`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        const mappedStages: StageRecord[] = data.map((s: any) => ({
          id: s.id,
          name: s.label || s.name || "Unknown Stage",
          pipelineId: s.pipelineId,
        }));
        setStages(mappedStages);
      }
    } catch (e) {
      console.error("Failed to fetch stages", e);
    }
  };

  // Parse JSON array string like '["id1","id2"]' into comma-separated "id1,id2"
  const parseStageIds = (raw: any): string => {
    if (!raw) return "";
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.join(",");
      } catch {
        // fallback: already comma-separated or plain string
        return raw;
      }
    }
    if (Array.isArray(raw)) return raw.join(",");
    return "";
  };

  const fetchAllConfigs = async (roleNameMap?: Map<string, string>) => {
    const nameMap = roleNameMap || roleNameMapRef.current;
    try {
      const res = await fetch(`${API_BASE_URL}/B7A3E1DA`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        const configs: RoleStageConfig[] = Array.isArray(data)
          ? data.map((c: any) => ({
              RoleId: c.roleId || c.RoleId || "",
              PipelineId: c.pipelineId || c.PipelineId || "",
              StartStageId: c.startStageId || c.StartStageId || "",
              IncludeNoStage: c.includeNoStage ?? c.IncludeNoStage ?? false,
              AccessibleStageIds: parseStageIds(c.accessibleStageIds || c.AccessibleStageIds),
              HandoffStageIds: parseStageIds(c.handoffStageIds || c.HandoffStageIds),
            }))
          : [];
        setAllConfigs(configs);

        // Derive roles list from configs (one entry per unique RoleId)
        const roleMap = new Map<string, RoleRecord>();
        if (Array.isArray(data)) {
          data.forEach((c: any) => {
            const roleId = c.roleId || c.RoleId || "";
            if (roleId && !roleMap.has(roleId)) {
              roleMap.set(roleId, {
                id: roleId,
                name: c.roleName || c.name || nameMap.get(roleId) || roleId,
                department: "General",
                status: (c.isActive === false ? "inactive" : "active") as RoleStatus,
                description: "",
                members: 0,
                updatedAt: c.modifiedDate || c.createdDate || new Date().toISOString(),
              });
            }
          });
        }
        setRoles(Array.from(roleMap.values()));
      }
    } catch (e) {
      console.error("Failed to fetch all role stage configs", e);
    }
  };

  const deleteConfigForRole = async (roleId: string, pipelineId: string) => {
    if (!roleId || !pipelineId) return;
    try {
      await fetch(`${API_BASE_URL}/C8B4F2E1?roleId=${roleId}&pipelineId=${pipelineId}`, {
        method: "DELETE",
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
    } catch (e) {
      console.error("Failed to delete config", e);
    }
  };

  // Convert comma-separated IDs to JSON array string for API
  const toStageIdsPayload = (csv: string): string => {
    const ids = csv.split(",").filter(Boolean);
    return JSON.stringify(ids);
  };

  const upsertConfig = async (config: RoleStageConfig) => {
    const payload = {
      roleId: config.RoleId,
      pipelineId: config.PipelineId,
      startStageId: config.StartStageId || null,
      includeNoStage: config.IncludeNoStage || false,
      accessibleStageIds: toStageIdsPayload(config.AccessibleStageIds),
      handoffStageIds: toStageIdsPayload(config.HandoffStageIds),
    };
    const res = await fetch(`${API_BASE_URL}/C8B4F2E0`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authToken: localStorage.getItem("authToken") || "",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Failed to upsert config");
    return res;
  };

  const fetchConfigForRoleAndPipeline = async (roleId: string, pipelineId: string) => {
    if (!roleId || !pipelineId) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/B7A3E1D9?roleId=${roleId}&pipelineId=${pipelineId}`,
        { headers: { authToken: localStorage.getItem("authToken") || "" } }
      );
      if (res.ok) {
        const data = await res.json();
        if (data) {
          setConfigForm({
            RoleId: data.roleId || data.RoleId || roleId,
            PipelineId: data.pipelineId || data.PipelineId || pipelineId,
            StartStageId: data.startStageId || data.StartStageId || "",
            IncludeNoStage: data.includeNoStage ?? data.IncludeNoStage ?? false,
            AccessibleStageIds: parseStageIds(data.accessibleStageIds || data.AccessibleStageIds),
            HandoffStageIds: parseStageIds(data.handoffStageIds || data.HandoffStageIds),
          });
        }
      } else {
        setConfigForm({
          RoleId: roleId,
          PipelineId: pipelineId,
          StartStageId: "",
          IncludeNoStage: false,
          AccessibleStageIds: "",
          HandoffStageIds: "",
        });
      }
    } catch (e) {
      console.error("Failed to fetch specific config", e);
    }
  };

  // Filtered roles
  const filteredRoles = useMemo(() => {
    const query = urlState.search.toLowerCase();
    const rolesWithHandoff = new Set<string>();
    allConfigs.forEach((c) => {
      if (c.HandoffStageIds && c.HandoffStageIds.length > 0) rolesWithHandoff.add(c.RoleId);
    });
    return roles.filter((role) => {
      const matchesSearch = !query || role.name.toLowerCase().includes(query);
      const f = urlState.filter || "default";
      if (f === "default") return matchesSearch;
      if (f === "active") return matchesSearch && role.status === "active";
      if (f === "inactive") return matchesSearch && role.status === "inactive";
      if (f === "has-handoff") return matchesSearch && rolesWithHandoff.has(role.id);
      if (f === "no-handoff") return matchesSearch && !rolesWithHandoff.has(role.id);
      return matchesSearch;
    });
  }, [roles, urlState.search, urlState.filter, allConfigs]);

  // Auto-select first role when list changes
  useEffect(() => {
    if (!selectedRoleId || !filteredRoles.some((r) => r.id === selectedRoleId)) {
      const fallback = filteredRoles[0]?.id ?? "";
      if (fallback !== selectedRoleId) setSelectedRoleId(fallback);
      if (fallback !== urlState.roleId) {
        setUrlState({ roleId: fallback || "", pipelineId: "", dealId: "" });
      }
    }
  }, [filteredRoles, selectedRoleId, urlState.roleId, setUrlState]);

  // When a role is selected and no pipeline in URL, auto-load its last known pipeline from allConfigs
  useEffect(() => {
    if (selectedRoleId && !urlState.pipelineId && allConfigs.length > 0) {
      const existingConfig = allConfigs.find((c) => c.RoleId === selectedRoleId);
      if (existingConfig?.PipelineId) {
        setUrlState({ pipelineId: existingConfig.PipelineId });
        // The effect below will trigger and fetch the full config
        return;
      }
    }
    // Fetch config when role + pipeline are both known
    if (selectedRoleId && urlState.pipelineId) {
      fetchConfigForRoleAndPipeline(selectedRoleId, urlState.pipelineId);
    } else {
      setConfigForm({
        RoleId: selectedRoleId || "",
        PipelineId: urlState.pipelineId || "",
        StartStageId: "",
        IncludeNoStage: false,
        AccessibleStageIds: "",
        HandoffStageIds: "",
      });
    }
  }, [selectedRoleId, urlState.pipelineId, allConfigs]);

  const selectedRole = roles.find((r) => r.id === selectedRoleId) ?? null;

  // --- Handlers ---
  const handleSearchChange = (value: string) => {
    setUrlState({ search: value });
    trackEvent({ page: "Roles", element: "SearchInput", pageAction: "update", search: value });
  };

  const handleFilterChange = (value: HandoverFilter) => {
    setUrlState({ filter: value });
    trackEvent({ page: "Roles", element: "Filter", pageAction: "update", filter: value });
  };

  const handleRoleSelection = (id: string) => {
    if (!id) return;
    setPanelMode("view");
    setSelectedRoleId(id);
    setUrlState({ roleId: id, pipelineId: "", dealId: "" });
    trackEvent({ page: "Roles", element: "RoleRow", pageAction: "select", roleId: id });
  };

  const handlePipelineSelection = (pipelineId: string) => {
    setUrlState({ pipelineId, dealId: "" });
    // Always keep RoleId in sync; if pipeline cleared, reset stages too
    setConfigForm((prev) => ({
      ...prev,
      RoleId: selectedRoleId,
      PipelineId: pipelineId,
      AccessibleStageIds: "",
    }));
    if (pipelineId) {
      trackEvent({ page: "Roles", element: "PipelineDropdown", pageAction: "select", pipelineId });
    }
  };

  // Open add panel
  const openAddPanel = () => {
    setRoleForm({ ...defaultRoleFormState });
    setSelectedRoleId("");
    setPanelMode("add");
  };

  // Open edit panel
  const openEditPanel = (id: string, event?: React.MouseEvent) => {
    event?.stopPropagation();
    const r = roles.find((x) => x.id === id);
    if (!r) return;
    setSelectedRoleId(id);
    // Pre-fill form with current pipeline + stages from configForm if same role
    const currentConfig = selectedRoleId === id ? configForm : null;
    setRoleForm({
      roleId: r.id,
      name: r.name,
      pipelineId: currentConfig?.PipelineId || urlState.pipelineId || "",
      startStageId: currentConfig?.StartStageId || "",
      includeNoStage: currentConfig?.IncludeNoStage || false,
      allDealStagesIds: currentConfig?.AccessibleStageIds
        ? currentConfig.AccessibleStageIds.split(",").filter(Boolean)
        : [],
      handoffStageIds: currentConfig?.HandoffStageIds
        ? currentConfig.HandoffStageIds.split(",").filter(Boolean)
        : [],
    });
    setPanelMode("edit");
  };

  // Open delete modal
  const openDeleteModal = (id: string, event?: React.MouseEvent) => {
    event?.stopPropagation();
    const r = roles.find((x) => x.id === id);
    if (r) {
      setRoleToDelete(r);
      setShowDeleteModal(true);
    }
  };

  const handleRoleFormSubmit = async () => {
    setIsSaving(true);
    try {
      if (panelMode === "add") {
        if (!roleForm.roleId) {
          toast({ title: "Please select a role", variant: "destructive" });
          setIsSaving(false);
          return;
        }
        const roleId = roleForm.roleId;
        const roleName = roleForm.name || roleId;

        // Add to local roles list if not already present
        if (!roles.find((r) => r.id === roleId)) {
          const newRole: RoleRecord = {
            id: roleId,
            name: roleName,
            department: "General",
            status: "active" as RoleStatus,
            description: "",
            members: 0,
            updatedAt: new Date().toISOString(),
          };
          setRoles((prev) => [newRole, ...prev]);
        }
        setSelectedRoleId(roleId);
        setUrlState({ roleId, pipelineId: roleForm.pipelineId || "" });

        if (roleForm.pipelineId) {
          const noStageId = stages.find((s) => s.name.toLowerCase() === "no stage")?.id;
          const includeNoStage = noStageId
            ? roleForm.allDealStagesIds.includes(noStageId) || roleForm.handoffStageIds.includes(noStageId)
            : false;
          const newConfig: RoleStageConfig = {
            RoleId: roleId,
            PipelineId: roleForm.pipelineId,
            StartStageId: roleForm.startStageId,
            IncludeNoStage: includeNoStage,
            AccessibleStageIds: roleForm.allDealStagesIds.join(","),
            HandoffStageIds: roleForm.handoffStageIds.join(","),
          };
          setConfigForm(newConfig);
          try {
            await upsertConfig(newConfig);
            await fetchAllConfigs();
          } catch {
            // Config save failed silently
          }
        }

        toast({ title: "Handover created", description: `${roleName} added to workspace.` });
        trackEvent({ page: "Roles", element: "AddRole", pageAction: "create" });
        setPanelMode("view");
      } else if (panelMode === "edit" && selectedRole) {
        setRoles((prev) =>
          prev.map((r) =>
            r.id === selectedRole.id ? { ...r, updatedAt: new Date().toISOString() } : r
          )
        );

        if (roleForm.pipelineId) {
          const noStageId = stages.find((s) => s.name.toLowerCase() === "no stage")?.id;
          const includeNoStage = noStageId
            ? roleForm.allDealStagesIds.includes(noStageId) || roleForm.handoffStageIds.includes(noStageId)
            : false;
          const updatedConfig: RoleStageConfig = {
            RoleId: selectedRole.id,
            PipelineId: roleForm.pipelineId,
            StartStageId: roleForm.startStageId,
            IncludeNoStage: includeNoStage,
            AccessibleStageIds: roleForm.allDealStagesIds.join(","),
            HandoffStageIds: roleForm.handoffStageIds.join(","),
          };
          setConfigForm(updatedConfig);
          setUrlState({ pipelineId: roleForm.pipelineId });
          try {
            await upsertConfig(updatedConfig);
            await fetchAllConfigs();
          } catch {
            toast({ title: "Config save failed", variant: "destructive" });
          }
        }

        toast({ title: "Handover updated", description: `${selectedRole.name} saved.` });
        trackEvent({ page: "Roles", element: "EditRole", pageAction: "update" });
        setPanelMode("view");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRole = async () => {
    if (!roleToDelete) return;
    const roleId = roleToDelete.id;

    // Delete all configs associated with this role from the API
    const roleConfigs = allConfigs.filter((c) => c.RoleId === roleId);
    await Promise.allSettled(
      roleConfigs.map((c) => deleteConfigForRole(c.RoleId, c.PipelineId))
    );

    setRoles((prev) => prev.filter((r) => r.id !== roleId));
    setAllConfigs((prev) => prev.filter((c) => c.RoleId !== roleId));

    if (selectedRoleId === roleId) {
      const fallback = filteredRoles.find((r) => r.id !== roleId)?.id || "";
      setSelectedRoleId(fallback);
      setUrlState({ roleId: fallback, pipelineId: "", dealId: "" });
    }
    toast({ title: "Handover deleted", description: `${roleToDelete.name} removed.` });
    trackEvent({ page: "Roles", element: "DeleteRole", pageAction: "delete" });
    setShowDeleteModal(false);
    setRoleToDelete(null);
  };


  return (
    <div className="flex flex-1 flex-row h-full w-full overflow-hidden">
      <RoleListSimple
        roles={roles}
        allConfigs={allConfigs}
        selectedRoleId={selectedRoleId}
        onSelectRole={handleRoleSelection}
        search={urlState.search || ""}
        onSearchChange={handleSearchChange}
        filter={(urlState.filter as HandoverFilter) || "default"}
        onFilterChange={handleFilterChange}
        onAddRole={openAddPanel}
        onEditRole={(id, e) => openEditPanel(id, e)}
        onDeleteRole={(id, e) => openDeleteModal(id, e)}
      />

      <RoleDetailView
        panelMode={panelMode}
        role={selectedRole}
        pipelines={pipelines}
        stages={stages}
        availableRoles={availableRoles}
        selectedPipelineId={urlState.pipelineId || ""}
        configForm={configForm}
        roleForm={roleForm}
        setRoleForm={setRoleForm}
        onSaveRole={handleRoleFormSubmit}
        onCancelForm={() => setPanelMode("view")}
        isSaving={isSaving}
        onEditRole={() => selectedRole && openEditPanel(selectedRole.id)}
        onDeleteRole={() => selectedRole && openDeleteModal(selectedRole.id)}
      />

      {/* ── Delete Confirmation Modal ── */}
      {showDeleteModal && roleToDelete && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-start sm:items-center justify-center p-4 sm:p-6 overflow-y-auto z-50"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowDeleteModal(false);
              setRoleToDelete(null);
            }
          }}
        >
          <div className="bg-teams rounded-lg w-full max-w-[95vw] sm:max-w-[400px] p-4 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-[20px] font-semibold">Delete Handover</h2>
              <button
                onClick={() => { setShowDeleteModal(false); setRoleToDelete(null); }}
                className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition"
              >
                <X className="w-5 h-5 text-foreground" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-6">
              Are you sure you want to delete{" "}
              <strong className="text-foreground">{roleToDelete.name}</strong>? This will remove
              its mapping from pipelines.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowDeleteModal(false); setRoleToDelete(null); }}
                className="px-4 py-2 rounded-md bg-teams-hover teams-transition text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteRole}
                className="px-4 py-2 rounded-md bg-red-500 hover:bg-red-600 text-white teams-transition text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
