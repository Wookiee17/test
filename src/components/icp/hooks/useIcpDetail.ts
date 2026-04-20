import { useState, useEffect } from "react";
import { handleAuthFailure } from "@/utils/authUtils";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import type { IcpSegmentDetail } from "@/types/icp";

interface UseIcpDetailResult {
  detail: IcpSegmentDetail | null;
  isLoading: boolean;
  error: string | null;
}

export function useIcpDetail(
  icpType: string | null,
  groupKey: string | null
): UseIcpDetailResult {
  const [detail, setDetail] = useState<IcpSegmentDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!icpType || !groupKey) {
      setDetail(null);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setDetail(null);

    const token = localStorage.getItem("authToken") || "";
    const url = `${API_BASE_URL}/api/Icp/${API_ENDPOINTS.ICP_SIMPLE_DETAIL}?type=${encodeURIComponent(icpType)}&group=${encodeURIComponent(groupKey)}`;

    fetch(url, { method: "GET", headers: { authToken: token } })
      .then((res) => {
        if (res.status === 401) {
          handleAuthFailure();
          return null;
        }
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: IcpSegmentDetail | null) => {
        if (!cancelled && data) setDetail(data);
      })
      .catch((e) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Failed to load detail");
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [icpType, groupKey]);

  return { detail, isLoading, error };
}
