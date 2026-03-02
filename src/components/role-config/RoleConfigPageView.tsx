import { useEffect, useMemo, useState } from "react";
import { SyncLoader } from "react-spinners";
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
import { useHandoffConfig } from "./hooks/useHandoffConfig";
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

  const selectedRole = useMemo(
    () => availableRoles.find((r) => r.id === selectedRoleId) ?? null,
    [availableRoles, selectedRoleId]
  );

  const roleName = selectedRole?.name ?? "";

  // Role config state hook (localStorage-backed, for DataScope/Summary)
  const {
    formState,
    save,
    reset,
  } = useRoleConfigState(selectedRoleId, roleName);

  // Handoff config hook (AD460501 / AD460502)
  const handoff = useHandoffConfig(selectedRoleId);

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

  // --- API Fetching ---
  useEffect(() => {
    trackPageView("RoleConfig");
    fetchPipelines();
    fetchStages();
    fetchRoleNames();
    fetchRolesAndConfigs();
  }, []);

  const fetchRolesAndConfigs = async () => {
    setIsLoading(true);
    try {
      await fetchAllConfigs();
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

  const fetchRoleNames = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/F20F055F`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        const roles: AvailableRole[] = (Array.isArray(data) ? data : [])
          .filter((r: any) => r.id && r.name)
          .map((r: any) => ({ id: r.id, name: r.name }));
        setAvailableRoles(roles);
      }
    } catch (e) {
      console.error("Failed to fetch role names", e);
    }
  };

  const fetchAllConfigs = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/B7A3E1DA`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        const rawList: any[] = Array.isArray(data) ? data : [];

        const configs: RoleStageConfig[] = rawList.map((c: any) => ({
          RoleId: c.roleId || c.RoleId || "",
          PipelineId: c.pipelineId || c.PipelineId || "",
          StartStageId: c.startStageId || c.StartStageId || "",
          IncludeNoStage: c.includeNoStage ?? c.IncludeNoStage ?? false,
          AccessibleStageIds: parseStageIds(c.accessibleStageIds || c.AccessibleStageIds),
          HandoffStageIds: parseStageIds(c.handoffStageIds || c.HandoffStageIds),
        }));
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

  // --- Loading state ---
  if (isLoading) {
    return (
      <div className="flex flex-1 flex-row h-full w-full overflow-hidden">
        <RoleConfigSidebar
          roles={sidebarRoles}
          selectedRoleId={selectedRoleId}
          onSelectRole={handleRoleSelect}
          isLoading={isLoading}
        />
        <div className="flex-1 flex items-center justify-center bg-teams">
          <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
            <SyncLoader color="#4F46E5" size={8} margin={2} />
            <span>Loading roles...</span>
          </div>
        </div>
      </div>
    );
  }

  // --- No role selected ---
  if (!selectedRole) {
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
              roleId={selectedRoleId}
              roleName={roleName}
            />
          }
          handoffContent={
            <HandoffRulesTab
              roleId={selectedRoleId}
              roleName={roleName}
              config={handoff.config}
              isLoading={handoff.isLoading}
              isSaving={handoff.isSaving}
              isDirty={handoff.isDirty}
              hasFetchError={handoff.hasFetchError}
              localLeadStageIds={handoff.localLeadStageIds}
              localLifecycleStageIds={handoff.localLifecycleStageIds}
              localDealStageIds={handoff.localDealStageIds}
              onToggleLeadStage={handoff.toggleLeadStageId}
              onToggleLifecycleStage={handoff.toggleLifecycleStageId}
              onToggleDealStage={handoff.toggleDealStageId}
              onSave={handoff.saveHandoffConfig}
              onRetry={handoff.refetch}
              onReset={() => {}}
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
              activePipelines={activePipelineCount}
              dealStages={dealStageCount}
              handoffConditions={formState.handoffConditions}
              selectedLeadStageIds={formState.selectedLeadStageIds}
              selectedLifecycleStageIds={formState.selectedLifecycleStageIds}
            />
          }
        />
      </div>
    </div>
  );
}
