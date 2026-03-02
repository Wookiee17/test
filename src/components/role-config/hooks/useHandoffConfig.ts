import { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { ApiHandoffConfig } from "../role-config.data";

interface UseHandoffConfigReturn {
  config: ApiHandoffConfig | null;
  isLoading: boolean;
  isSaving: boolean;
  isDirty: boolean;
  hasFetchError: boolean;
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
  const [hasFetchError, setHasFetchError] = useState(false);

  const fetchHandoffConfig = useCallback(async () => {
    if (!roleId) return;
    setIsLoading(true);
    setHasFetchError(false);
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
        setHasFetchError(false);
      } else {
        setHasFetchError(true);
      }
    } catch (e) {
      console.error("Failed to fetch handoff config", e);
      setHasFetchError(true);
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
        toast({ title: "Handover config saved", description: "Handover configuration updated successfully." });
        await fetchHandoffConfig();
      } else {
        toast({ title: "Save failed", description: "Could not save handover config.", variant: "destructive" });
      }
    } catch (e) {
      console.error("Failed to save handover config", e);
      toast({ title: "Save failed", description: "Could not save handover config.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    config,
    isLoading,
    isSaving,
    isDirty,
    hasFetchError,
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
