import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  RoleConfigFormState,
  getDefaultFormState,
  HandoffCondition,
  DataScopeConfig,
} from "../role-config.data";

const STORAGE_PREFIX = "role-config-";

function loadFromStorage(roleId: string): Partial<RoleConfigFormState> | null {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${roleId}`);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore parse errors
  }
  return null;
}

function saveToStorage(roleId: string, state: RoleConfigFormState) {
  try {
    const { isDirty, ...rest } = state;
    localStorage.setItem(`${STORAGE_PREFIX}${roleId}`, JSON.stringify(rest));
  } catch {
    // ignore storage errors
  }
}

export function useRoleConfigState(roleId: string, roleName: string) {
  const initialSnapshotRef = useRef<RoleConfigFormState | null>(null);

  const [formState, setFormState] = useState<RoleConfigFormState>(() => {
    const defaults = getDefaultFormState(roleName);
    defaults.roleId = roleId;
    const saved = loadFromStorage(roleId);
    if (saved) {
      const merged = { ...defaults, ...saved, roleId, isDirty: false };
      initialSnapshotRef.current = merged;
      return merged;
    }
    initialSnapshotRef.current = defaults;
    return defaults;
  });

  // Reset form when role changes
  useEffect(() => {
    if (!roleId) return;
    const defaults = getDefaultFormState(roleName);
    defaults.roleId = roleId;
    const saved = loadFromStorage(roleId);
    const state = saved ? { ...defaults, ...saved, roleId, isDirty: false } : defaults;
    initialSnapshotRef.current = state;
    setFormState(state);
  }, [roleId, roleName]);

  // Dirty tracking
  const isDirty = useMemo(() => {
    if (!initialSnapshotRef.current) return false;
    const snap = initialSnapshotRef.current;
    return (
      snap.selectedPresetId !== formState.selectedPresetId ||
      JSON.stringify(snap.selectedLeadStageIds) !== JSON.stringify(formState.selectedLeadStageIds) ||
      JSON.stringify(snap.selectedLifecycleStageIds) !== JSON.stringify(formState.selectedLifecycleStageIds) ||
      JSON.stringify(snap.handoffConditions) !== JSON.stringify(formState.handoffConditions) ||
      JSON.stringify(snap.dataScope) !== JSON.stringify(formState.dataScope)
    );
  }, [formState]);

  // Toggle a lead stage selection
  const toggleLeadStage = useCallback((stageId: string) => {
    setFormState((prev) => ({
      ...prev,
      selectedLeadStageIds: prev.selectedLeadStageIds.includes(stageId)
        ? prev.selectedLeadStageIds.filter((id) => id !== stageId)
        : [...prev.selectedLeadStageIds, stageId],
      selectedPresetId: "", // clear preset when manual change
    }));
  }, []);

  // Toggle a lifecycle stage selection
  const toggleLifecycleStage = useCallback((stageId: string) => {
    setFormState((prev) => ({
      ...prev,
      selectedLifecycleStageIds: prev.selectedLifecycleStageIds.includes(stageId)
        ? prev.selectedLifecycleStageIds.filter((id) => id !== stageId)
        : [...prev.selectedLifecycleStageIds, stageId],
      selectedPresetId: "",
    }));
  }, []);

  // Update handoff conditions
  const setHandoffConditions = useCallback((conditions: HandoffCondition[]) => {
    setFormState((prev) => ({
      ...prev,
      handoffConditions: conditions,
    }));
  }, []);

  // Update data scope
  const setDataScope = useCallback((dataScope: DataScopeConfig) => {
    setFormState((prev) => ({
      ...prev,
      dataScope,
    }));
  }, []);

  // Save to localStorage
  const save = useCallback(() => {
    if (!roleId) return;
    saveToStorage(roleId, formState);
    initialSnapshotRef.current = { ...formState, isDirty: false };
    setFormState((prev) => ({ ...prev, isDirty: false }));
  }, [roleId, formState]);

  // Reset to initial snapshot
  const reset = useCallback(() => {
    if (initialSnapshotRef.current) {
      setFormState({ ...initialSnapshotRef.current, isDirty: false });
    }
  }, []);

  return {
    formState: { ...formState, isDirty },
    toggleLeadStage,
    toggleLifecycleStage,
    setHandoffConditions,
    setDataScope,
    save,
    reset,
  };
}
