import { useState, useCallback } from 'react';
import { activityApi, type UpdateActivityRequest } from '@/api/activityApi';

/**
 * SAL-600 — thin mutation wrappers for editing/deleting a contact activity.
 * Mirrors the Deal CRUD `useDealMutations` pattern; throws on non-ok so callers
 * can toast + keep their dialog open.
 */
export function useActivityMutations() {
  const [isMutating, setIsMutating] = useState(false);

  const updateActivity = useCallback(async (activityId: string, body: UpdateActivityRequest): Promise<void> => {
    setIsMutating(true);
    try {
      await activityApi.updateActivity(activityId, body);
    } finally {
      setIsMutating(false);
    }
  }, []);

  const deleteActivity = useCallback(async (activityId: string): Promise<void> => {
    setIsMutating(true);
    try {
      await activityApi.deleteActivity(activityId);
    } finally {
      setIsMutating(false);
    }
  }, []);

  return { updateActivity, deleteActivity, isMutating };
}
