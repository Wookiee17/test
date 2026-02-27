import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "@/components/ui/use-toast";
import { trackEvent, trackPageView } from "@/utils/tracking";
import { API_BASE_URL } from "@/lib/utils";
import {
  PipelineRecord,
  RoleStageConfig,
  StageRecord,
} from "../roles/roles.data";
import { classifyRole } from "./role-config.data";
import { useRoleConfigState } from "./hooks/useRoleConfigState";
import RoleConfigSidebar from "./RoleConfigSidebar";
import RoleConfigHeader from "./RoleConfigHeader";
import RoleConfigTabs from "./RoleConfigTabs";
import FiltersTab from "./tabs/FiltersTab";
import HandoffRulesTab from "./tabs/HandoffRulesTab";
import DataScopeTab from "./tabs/DataScopeTab";
import SummaryTab from "./tabs/SummaryTab";

type AvailableRole = { id: string; name: string };

export default function RoleConfigPageView() {
  // API state
  const [pipelines, setPipelines] = useState<PipelineRecord[]>([]);
  const [stages, setStages] = useState<StageRecord[]>([]);
  const [allConfigs, setAllConfigs] = useState<RoleStageConfig[]>([]);
  const [availableRoles, setAvailableRoles] = useState<AvailableRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedRoleId, setSelectedRoleId] = useState("");
  const roleNameMapRef = useRef<Map<string, string>>(new Map());

  const selectedRole = useMemo(
    () => availableRoles.find((r) => r.id === selectedRoleId) ?? null,
    [availableRoles, selectedRoleId]
  );

  const roleName = selectedRole?.name ?? "";

  // Role config state hook (localStorage-backed)
  const {
    formState,
    toggleLeadStage,
    toggleLifecycleStage,
    setPreset,
    save,
    reset,
  } = useRoleConfigState(selectedRoleId, roleName);

  // Sidebar data: roles with config counts
  const sidebarRoles = useMemo(() => {
    return availableRoles.map((r) => ({
      id: r.id,
      name: r.name,
      configCount: allConfigs.filter((c) => c.RoleId === r.id).length,
    }));
  }, [availableRoles, allConfigs]);

  // Pipeline/stage counts for summary
  const activePipelineCount = useMemo(() => {
    const roleConfigs = allConfigs.filter((c) => c.RoleId === selectedRoleId);
    const pipelineIds = new Set(roleConfigs.map((c) => c.PipelineId));
    return pipelineIds.size;
  }, [allConfigs, selectedRoleId]);

  const dealStageCount = useMemo(() => {
    const roleConfigs = allConfigs.filter((c) => c.RoleId === selectedRoleId);
    let count = 0;
    roleConfigs.forEach((c) => {
      const ids = (c.AccessibleStageIds || "").split(",").filter(Boolean);
      count += ids.length;
    });
    return count;
  }, [allConfigs, selectedRoleId]);

  // --- API Fetching (reused from RolesPageView) ---
  useEffect(() => {
    trackPageView("RoleConfig");
    fetchPipelines();
    fetchStages();
    fetchRolesAndConfigs();
  }, []);

  // Auto-select first role when data loads
  useEffect(() => {
    if (!selectedRoleId && availableRoles.length > 0) {
      setSelectedRoleId(availableRoles[0].id);
    }
  }, [availableRoles, selectedRoleId]);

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
    setIsLoading(true);
    try {
      const roleNameMap = await fetchRoleNames();
      roleNameMapRef.current = roleNameMap;
      await fetchAllConfigs(roleNameMap);
    } finally {
      setIsLoading(false);
    }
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

  const parseStageIds = (raw: any): string => {
    if (!raw) return "";
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.join(",");
      } catch {
        return raw;
      }
    }
    if (Array.isArray(raw)) return raw.join(",");
    return "";
  };

  const fetchAllConfigs = async (roleNameMap?: Map<string, string>) => {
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
      }
    } catch (e) {
      console.error("Failed to fetch all role stage configs", e);
    }
  };

  // --- Handlers ---
  const handleRoleSelect = (id: string) => {
    setSelectedRoleId(id);
    trackEvent({ page: "RoleConfig", element: "Sidebar", pageAction: "select", roleId: id });
  };

  const handleSave = () => {
    save();
    toast({
      title: "Configuration saved",
      description: `${roleName} configuration has been saved.`,
    });
    trackEvent({ page: "RoleConfig", element: "SaveButton", pageAction: "save" });
  };

  const handleReset = () => {
    reset();
    toast({ title: "Configuration reset", description: "Changes have been reverted." });
    trackEvent({ page: "RoleConfig", element: "ResetButton", pageAction: "reset" });
  };

  // --- Empty state ---
  if (!selectedRole && !isLoading) {
    return (
      <div className="flex flex-1 flex-row h-full w-full overflow-hidden">
        <RoleConfigSidebar
          roles={sidebarRoles}
          selectedRoleId={selectedRoleId}
          onSelectRole={handleRoleSelect}
        />
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <RoleConfigHeader
            roleName=""
            isDirty={false}
            onSave={() => {}}
            onReset={() => {}}
          />
          <div className="flex-1 flex items-center justify-center bg-teams">
            <div className="text-center">
              <h3 className="text-lg font-medium mb-2">No role selected</h3>
              <p className="text-sm text-muted-foreground">
                Select a role from the sidebar to configure.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-row h-full w-full overflow-hidden">
      <RoleConfigSidebar
        roles={sidebarRoles}
        selectedRoleId={selectedRoleId}
        onSelectRole={handleRoleSelect}
      />

      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <RoleConfigHeader
          roleName={roleName}
          isDirty={formState.isDirty}
          onSave={handleSave}
          onReset={handleReset}
        />

        <RoleConfigTabs
          filtersContent={
            <FiltersTab
              roleName={roleName}
              selectedPresetId={formState.selectedPresetId}
              selectedLeadStageIds={formState.selectedLeadStageIds}
              selectedLifecycleStageIds={formState.selectedLifecycleStageIds}
              onPresetSelect={setPreset}
              onToggleLeadStage={toggleLeadStage}
              onToggleLifecycleStage={toggleLifecycleStage}
            />
          }
          handoffContent={
            <HandoffRulesTab
              roleName={roleName}
              conditions={formState.handoffConditions}
            />
          }
          dataScopeContent={
            <DataScopeTab
              roleName={roleName}
              dataScope={formState.dataScope}
            />
          }
          summaryContent={
            <SummaryTab
              roleName={roleName}
              selectedLeadStageIds={formState.selectedLeadStageIds}
              selectedLifecycleStageIds={formState.selectedLifecycleStageIds}
              activePipelines={activePipelineCount}
              dealStages={dealStageCount}
              handoffConditions={formState.handoffConditions}
            />
          }
        />
      </div>
    </div>
  );
}
