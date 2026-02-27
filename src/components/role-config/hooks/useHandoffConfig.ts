import { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { ApiHandoffConfig } from "../role-config.data";

interface UseHandoffConfigReturn {
  config: ApiHandoffConfig | null;
  isLoading: boolean;
  isSaving: boolean;
  isDirty: boolean;
  localLeadStageIds: string[];
  localLifecycleStageIds: string[];
  localDealStageIds: string[];
  toggleLeadStageId: (id: string) => void;
  toggleLifecycleStageId: (id: string) => void;
  toggleDealStageId: (id: string) => void;
  saveHandoffConfig: () => Promise<void>;
  refetch: () => void;
}

export function useHandoffConfig(roleId: string): UseHandoffConfigReturn {
  const [config, setConfig] = useState<ApiHandoffConfig | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [localLeadStageIds, setLocalLeadStageIds] = useState<string[]>([]);
  const [localLifecycleStageIds, setLocalLifecycleStageIds] = useState<string[]>([]);
  const [localDealStageIds, setLocalDealStageIds] = useState<string[]>([]);
  const [isDirty, setIsDirty] = useState(false);

  const fetchHandoffConfig = useCallback(async () => {
    if (!roleId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/AD460501?roleId=${roleId}`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data: ApiHandoffConfig = await res.json();
        setConfig(data);
        setLocalLeadStageIds(data.leadStageIds ?? []);
        setLocalLifecycleStageIds(data.lifecycleStageIds ?? []);
        setLocalDealStageIds(data.dealStageIds ?? []);
        setIsDirty(false);
      }
    } catch (e) {
      console.error("Failed to fetch handoff config", e);
    } finally {
      setIsLoading(false);
    }
  }, [roleId]);

  useEffect(() => {
    fetchHandoffConfig();
  }, [fetchHandoffConfig]);

  const toggle = (
    id: string,
    list: string[],
    setter: (v: string[]) => void
  ) => {
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    setter(next);
    setIsDirty(true);
  };

  const toggleLeadStageId = (id: string) =>
    toggle(id, localLeadStageIds, setLocalLeadStageIds);

  const toggleLifecycleStageId = (id: string) =>
    toggle(id, localLifecycleStageIds, setLocalLifecycleStageIds);

  const toggleDealStageId = (id: string) =>
    toggle(id, localDealStageIds, setLocalDealStageIds);

  const saveHandoffConfig = async () => {
    if (!roleId) return;
    setIsSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/AD460502`, {
        method: "PUT",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          roleId,
          leadStageIds: localLeadStageIds,
          lifecycleStageIds: localLifecycleStageIds,
          dealStageIds: localDealStageIds,
        }),
      });
      if (res.ok) {
        setIsDirty(false);
        toast({ title: "Handoff config saved", description: "Handoff configuration updated successfully." });
      } else {
        toast({ title: "Save failed", description: "Could not save handoff config.", variant: "destructive" });
      }
    } catch (e) {
      console.error("Failed to save handoff config", e);
      toast({ title: "Save failed", description: "Could not save handoff config.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    config,
    isLoading,
    isSaving,
    isDirty,
    localLeadStageIds,
    localLifecycleStageIds,
    localDealStageIds,
    toggleLeadStageId,
    toggleLifecycleStageId,
    toggleDealStageId,
    saveHandoffConfig,
    refetch: fetchHandoffConfig,
  };
}
