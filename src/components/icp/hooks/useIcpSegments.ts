import { useState, useEffect, useCallback } from "react";
import { handleAuthFailure } from "@/utils/authUtils";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import type { IcpSimpleSegment, IcpSimpleData } from "@/types/icp";

export function useIcpSegments() {
  const [data, setData] = useState<IcpSimpleData>({ iicp: [], sicp: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSegments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const headers = { authToken: localStorage.getItem("authToken") || "" };

      const [iicpRes, sicpRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/Icp/${API_ENDPOINTS.ICP_SIMPLE_IICP}`, { method: "GET", headers }),
        fetch(`${API_BASE_URL}/api/Icp/${API_ENDPOINTS.ICP_SIMPLE_SICP}`, { method: "GET", headers }),
      ]);

      if (iicpRes.status === 401 || sicpRes.status === 401) {
        handleAuthFailure();
        return;
      }

      if (!iicpRes.ok) throw new Error(`Failed to load Industry ICPs (${iicpRes.status})`);
      if (!sicpRes.ok) throw new Error(`Failed to load Company Size ICPs (${sicpRes.status})`);

      const iicp: IcpSimpleSegment[] = await iicpRes.json();
      const sicp: IcpSimpleSegment[] = await sicpRes.json();

      setData({ iicp, sicp });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load ICP data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSegments();
  }, [fetchSegments]);

  /** All segments as a flat list (IICP first, then SICP) */
  const allSegments = [...data.iicp, ...data.sicp];

  return { data, allSegments, isLoading, error, refetch: fetchSegments };
}
