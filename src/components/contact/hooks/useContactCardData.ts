import { useState, useEffect, useRef, useCallback } from "react";
import {
  getContactCardCache,
  saveContactCardCache,
} from "@/utils/indexedDB";
import { toast } from "@/components/ui/use-toast";

// Module-level state: track in-flight background refreshes and show one toast when all complete.
// Also track which contactId+cardType pairs have already refreshed so tab-switching
// (which unmounts/remounts cards) does not re-trigger the toast.
let pendingRefreshCount = 0;
let refreshToastTimer: ReturnType<typeof setTimeout> | null = null;
const refreshedKeys = new Set<string>();

function resetRefreshTracking() {
  pendingRefreshCount = 0;
  if (refreshToastTimer) {
    clearTimeout(refreshToastTimer);
    refreshToastTimer = null;
  }
  refreshedKeys.clear();
}

function trackRefreshStarted(contactId: string, cardType: string): boolean {
  const key = `${contactId}:${cardType}`;
  if (refreshedKeys.has(key)) return false; // already refreshed this session
  pendingRefreshCount++;
  return true;
}

function trackRefreshCompleted(contactId: string, cardType: string) {
  const key = `${contactId}:${cardType}`;
  refreshedKeys.add(key);
  pendingRefreshCount = Math.max(0, pendingRefreshCount - 1);
  // Debounce the toast so we wait for any remaining in-flight refreshes to land
  if (refreshToastTimer) clearTimeout(refreshToastTimer);
  refreshToastTimer = setTimeout(() => {
    if (pendingRefreshCount === 0) {
      toast({ description: "Prospecting updated" });
    }
    refreshToastTimer = null;
  }, 1500);
}

interface UseContactCardDataOptions<T> {
  contactId: string;
  cardType: string;
  fetchFn: (signal: AbortSignal) => Promise<T>;
  enabled?: boolean;
  onSuccess?: (data: T) => void;
  onError?: (error: Error) => void;
}

interface UseContactCardDataReturn<T> {
  data: T | null;
  isLoading: boolean;
  isCacheHit: boolean;
  isRefreshing: boolean;
  error: string | null;
  refresh: () => void;
}

export function useContactCardData<T>({
  contactId,
  cardType,
  fetchFn,
  enabled = true,
  onSuccess,
  onError,
}: UseContactCardDataOptions<T>): UseContactCardDataReturn<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCacheHit, setIsCacheHit] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const mountedContactIdRef = useRef(contactId);
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);
  const fetchFnRef = useRef(fetchFn);
  const servedCacheRef = useRef(false);

  // Keep refs updated
  onSuccessRef.current = onSuccess;
  onErrorRef.current = onError;
  fetchFnRef.current = fetchFn;

  const fetchData = useCallback(
    async (forContactId: string, forceRefresh = false) => {
      // Abort any in-flight request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      // Reset error
      setError(null);

      // Step 1: Check IndexedDB cache
      if (!forceRefresh) {
        try {
          const cached = await getContactCardCache<T>(forContactId, cardType);
          if (cached !== null && mountedContactIdRef.current === forContactId) {
            setData(cached);
            setIsCacheHit(true);
            setIsLoading(false);
            setIsRefreshing(true);
            servedCacheRef.current = trackRefreshStarted(forContactId, cardType);
            onSuccessRef.current?.(cached);
          }
        } catch {
          // Cache check failed, proceed to fetch
        }
      }

      // Step 2: Fetch fresh data
      try {
        const freshData = await fetchFnRef.current(controller.signal);

        // Race condition guard
        if (mountedContactIdRef.current !== forContactId) return;
        if (controller.signal.aborted) return;

        setData(freshData);
        setIsLoading(false);
        setIsRefreshing(false);
        setIsCacheHit(false);
        setError(null);
        onSuccessRef.current?.(freshData);

        // Notify user when background refresh brings new data
        if (servedCacheRef.current) {
          trackRefreshCompleted(forContactId, cardType);
        }
        servedCacheRef.current = false;

        // Save to cache (fire and forget)
        saveContactCardCache(forContactId, cardType, freshData).catch(() => {});
      } catch (err) {
        // Decrement pending counter even on failure/abort to avoid stuck counter
        if (servedCacheRef.current) {
          trackRefreshCompleted(forContactId, cardType);
          servedCacheRef.current = false;
        }

        if (controller.signal.aborted) return;
        if (mountedContactIdRef.current !== forContactId) return;

        const errorMsg =
          err instanceof Error ? err.message : "Failed to load data";

        // If we had cached data, keep showing it
        setIsRefreshing(false);
        setIsLoading(false);

        // Only set error if we have no data at all
        if (!data && !isCacheHit) {
          setError(errorMsg);
        }

        onErrorRef.current?.(
          err instanceof Error ? err : new Error(errorMsg)
        );
      }
    },
    [cardType, data, isCacheHit]
  );

  // Main effect: triggers on contactId change
  useEffect(() => {
    const prevContactId = mountedContactIdRef.current;
    mountedContactIdRef.current = contactId;

    // When navigating to a different contact, clear the per-card refresh tracking
    // so the toast can fire once for the new contact's first load.
    if (contactId && contactId !== prevContactId) {
      resetRefreshTracking();
    }

    if (!contactId || !enabled) {
      setData(null);
      setIsLoading(false);
      setIsCacheHit(false);
      setIsRefreshing(false);
      setError(null);
      return;
    }

    // Reset state for new contact
    setData(null);
    setIsLoading(true);
    setIsCacheHit(false);
    setIsRefreshing(false);
    setError(null);
    servedCacheRef.current = false;

    fetchData(contactId);

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
    };
  }, [contactId, enabled, cardType]); // eslint-disable-line react-hooks/exhaustive-deps

  const refresh = useCallback(() => {
    if (contactId && enabled) {
      setIsLoading(true);
      setIsCacheHit(false);
      fetchData(contactId, true);
    }
  }, [contactId, enabled, fetchData]);

  return { data, isLoading, isCacheHit, isRefreshing, error, refresh };
}
