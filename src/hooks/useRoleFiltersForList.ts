import { useState, useEffect, useCallback } from "react";
import { API_BASE_URL } from "@/lib/utils";

export type RoleFilterItem = {
  id: string;
  name: string;
  isDefault: boolean;
};

export function useRoleFiltersForList(roleId: string): {
  filters: RoleFilterItem[];
  isLoading: boolean;
} {
  const [filters, setFilters] = useState<RoleFilterItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchFilters = useCallback(async () => {
    if (!roleId) {
      setFilters([]);
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/AD460503?roleId=${roleId}`, {
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.ok) {
        const data = await res.json();
        // API returns { filters: [...] } or a plain array
        const list: any[] = data?.filters ?? (Array.isArray(data) ? data : []);
        setFilters(
          list
            .filter((f: any) => f.id && f.name)
            .map((f: any) => ({
              id: f.id,
              name: f.name,
              isDefault: f.isDefault ?? false,
            }))
        );
      }
    } catch (e) {
      console.error("Failed to fetch role filters for list", e);
    } finally {
      setIsLoading(false);
    }
  }, [roleId]);

  useEffect(() => {
    fetchFilters();
  }, [fetchFilters]);

  return { filters, isLoading };
}
