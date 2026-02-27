import { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { PipelineRecord, RoleStageConfig } from "../../roles/roles.data";

export type DealStageItem = {
  id: string;
  label: string;
  pipelineId: string;
  displayOrder: number;
};

export type UpsertRoleStageConfigPayload = {
  RoleId: string;
  PipelineId: string;
  StartStageId: string;
  IncludeNoStage: boolean;
  AccessibleStageIds: string; // comma separated
  HandoffStageIds: string;    // comma separated
};

function parseStageIds(raw: any): string {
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
}

export function useRoleStageConfigs(roleId: string) {
  const [configs, setConfigs] = useState<RoleStageConfig[]>([]);
  const [pipelines, setPipelines] = useState<PipelineRecord[]>([]);
  const [stages, setStages] = useState<DealStageItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch pipelines + deal stages once (not role-dependent)
  useEffect(() => {
    const headers = { authToken: localStorage.getItem("authToken") || "" };

    fetch(`${API_BASE_URL}/A3F7B1C9`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: any[]) =>
        setPipelines(
          data.map((p) => ({
            id: p.id,
            name: p.label || p.name || "Unknown Pipeline",
            stageCount: 0,
            roleIds: [],
            description: "",
          }))
        )
      )
      .catch(() => setPipelines([]));

    fetch(`${API_BASE_URL}/D4E8F2A6`, { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: any[]) =>
        setStages(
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
      .catch(() => setStages([]));
  }, []);

  const fetchConfigs = useCallback(async () => {
    if (!roleId) {
      setConfigs([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/B7A3E1DA`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        const filtered: RoleStageConfig[] = Array.isArray(data)
          ? data
              .filter((c: any) => (c.roleId || c.RoleId) === roleId)
              .map((c: any) => ({
                RoleId: c.roleId || c.RoleId || "",
                PipelineId: c.pipelineId || c.PipelineId || "",
                StartStageId: c.startStageId || c.StartStageId || "",
                IncludeNoStage: c.includeNoStage ?? c.IncludeNoStage ?? false,
                AccessibleStageIds: parseStageIds(c.accessibleStageIds || c.AccessibleStageIds),
                HandoffStageIds: parseStageIds(c.handoffStageIds || c.HandoffStageIds),
              }))
          : [];
        setConfigs(filtered);
      }
    } catch (e) {
      console.error("Failed to fetch role stage configs", e);
    } finally {
      setIsLoading(false);
    }
  }, [roleId]);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  const upsertConfig = useCallback(
    async (payload: UpsertRoleStageConfigPayload) => {
      setIsSaving(true);
      try {
        const res = await fetch(`${API_BASE_URL}/C8B4F2E0`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          toast({ title: "Pipeline configuration saved" });
          await fetchConfigs();
        } else {
          toast({ title: "Failed to save pipeline configuration", variant: "destructive" });
        }
      } catch (e) {
        console.error("Failed to upsert role stage config", e);
        toast({ title: "Error saving configuration", variant: "destructive" });
      } finally {
        setIsSaving(false);
      }
    },
    [fetchConfigs]
  );

  const deleteConfig = useCallback(
    async (pipelineId: string) => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/C8B4F2E1?roleId=${encodeURIComponent(roleId)}&pipelineId=${encodeURIComponent(pipelineId)}`,
          {
            method: "DELETE",
            headers: { authToken: localStorage.getItem("authToken") || "" },
          }
        );
        if (res.ok) {
          toast({ title: "Pipeline access removed" });
          await fetchConfigs();
        } else {
          toast({ title: "Failed to remove pipeline access", variant: "destructive" });
        }
      } catch (e) {
        console.error("Failed to delete role stage config", e);
      }
    },
    [roleId, fetchConfigs]
  );

  return {
    configs,
    pipelines,
    stages,
    isLoading,
    isSaving,
    upsertConfig,
    deleteConfig,
    refetch: fetchConfigs,
  };
}
