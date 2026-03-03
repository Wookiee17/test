import { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import { ApiRoleFilter, OwnershipScope } from "../role-config.data";

interface CreateFilterPayload {
  roleId: string;
  name: string;
  ownershipScope: OwnershipScope;
  leadStageIds: string[];
  lifecycleStageIds: string[];
  dealStageIds: string[];
  pipelineIds: string[];
  includeNoStage: boolean;
}

interface UpdateFilterPayload {
  filterId: string;
  name?: string;
  ownershipScope?: OwnershipScope;
  leadStageIds?: string[];
  lifecycleStageIds?: string[];
  dealStageIds?: string[];
  pipelineIds?: string[];
  includeNoStage?: boolean;
}

interface UseRoleFiltersReturn {
  filters: ApiRoleFilter[];
  selectedFilterId: string;
  selectedFilter: ApiRoleFilter | null;
  isLoading: boolean;
  setSelectedFilterId: (id: string) => void;
  createFilter: (payload: Omit<CreateFilterPayload, "roleId">) => Promise<string | null>;
  updateFilter: (payload: UpdateFilterPayload) => Promise<void>;
  deleteFilter: (filterId: string) => Promise<void>;
  refetch: () => void;
}

export function useRoleFilters(roleId: string): UseRoleFiltersReturn {
  const [filters, setFilters] = useState<ApiRoleFilter[]>([]);
  const [selectedFilterId, setSelectedFilterId] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const fetchFilters = useCallback(async () => {
    if (!roleId) return;
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/AD460503?roleId=${roleId}`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        const list: ApiRoleFilter[] = data.filters ?? data ?? [];
        setFilters(list);
        // Auto-select Default (or first) filter
        if (list.length > 0) {
          const defaultFilter = list.find((f) => f.isDefault) ?? list[0];
          setSelectedFilterId((prev) => prev || defaultFilter.id);
        }
      }
    } catch (e) {
      console.error("Failed to fetch role filters", e);
    } finally {
      setIsLoading(false);
    }
  }, [roleId]);

  useEffect(() => {
    setSelectedFilterId("");
    fetchFilters();
  }, [fetchFilters]);

  const selectedFilter = filters.find((f) => f.id === selectedFilterId) ?? null;

  const createFilter = async (payload: Omit<CreateFilterPayload, "roleId">): Promise<string | null> => {
    try {
      const res = await fetch(`${API_BASE_URL}/AD460505`, {
        method: "POST",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ roleId, ...payload }),
      });
      if (res.ok) {
        const created: ApiRoleFilter = await res.json();
        toast({ title: "Filter created", description: `"${payload.name}" filter created.` });
        await fetchFilters();
        setSelectedFilterId(created.id);
        return created.id;
      } else {
        toast({ title: "Create failed", description: "Could not create filter.", variant: "destructive" });
        return null;
      }
    } catch (e) {
      console.error("Failed to create filter", e);
      toast({ title: "Create failed", description: "Could not create filter.", variant: "destructive" });
      return null;
    }
  };

  const updateFilter = async (payload: UpdateFilterPayload) => {
    try {
      const res = await fetch(`${API_BASE_URL}/AD460506`, {
        method: "PUT",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await fetchFilters();
      } else {
        toast({ title: "Update failed", description: "Could not update filter.", variant: "destructive" });
      }
    } catch (e) {
      console.error("Failed to update filter", e);
      toast({ title: "Update failed", description: "Could not update filter.", variant: "destructive" });
    }
  };

  const deleteFilter = async (filterId: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/AD460507?filterId=${filterId}`, {
        method: "DELETE",
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        toast({ title: "Filter deleted" });
        // If deleted filter was selected, switch to default
        if (selectedFilterId === filterId) {
          const remaining = filters.filter((f) => f.id !== filterId);
          const defaultFilter = remaining.find((f) => f.isDefault) ?? remaining[0];
          if (defaultFilter) setSelectedFilterId(defaultFilter.id);
        }
        await fetchFilters();
      } else {
        toast({ title: "Delete failed", description: "Could not delete filter.", variant: "destructive" });
      }
    } catch (e) {
      console.error("Failed to delete filter", e);
      toast({ title: "Delete failed", description: "Could not delete filter.", variant: "destructive" });
    }
  };

  return {
    filters,
    selectedFilterId,
    selectedFilter,
    isLoading,
    setSelectedFilterId,
    createFilter,
    updateFilter,
    deleteFilter,
    refetch: fetchFilters,
  };
}
