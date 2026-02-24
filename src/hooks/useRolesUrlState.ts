import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export type RolesUrlState = {
  search: string;
  filter: "default" | "active" | "inactive" | "has-handoff" | "no-handoff";
  department: string;
  roleId: string;
  pipelineId: string;
  dealId: string;
};

const DEFAULT_PARAMS: RolesUrlState = {
  search: "",
  filter: "default",
  department: "all",
  roleId: "",
  pipelineId: "",
  dealId: "",
};

const pickRolesParams = (params: URLSearchParams): RolesUrlState => ({
  search: params.get("search") ?? DEFAULT_PARAMS.search,
  filter: (params.get("filter") as RolesUrlState["filter"]) ?? DEFAULT_PARAMS.filter,
  department: params.get("department") ?? DEFAULT_PARAMS.department,
  roleId: params.get("roleId") ?? DEFAULT_PARAMS.roleId,
  pipelineId: params.get("pipelineId") ?? DEFAULT_PARAMS.pipelineId,
  dealId: params.get("dealId") ?? DEFAULT_PARAMS.dealId,
});

export const useRolesUrlState = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const state = useMemo(() => pickRolesParams(searchParams), [searchParams]);

  const setState = useCallback(
    (updates: Partial<RolesUrlState>) => {
      const next = { ...pickRolesParams(searchParams), ...updates };
      const merged = { ...DEFAULT_PARAMS, ...next } as RolesUrlState;
      const params = new URLSearchParams();

      (Object.keys(merged) as Array<keyof RolesUrlState>).forEach((key) => {
        const value = merged[key];
        const defaultValue = DEFAULT_PARAMS[key];
        if (value && value !== defaultValue) {
          params.set(key, value);
        }
      });

      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  return { state, setState } as const;
};
