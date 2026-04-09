import { useState, useEffect, useCallback } from "react";
import { handleAuthFailure } from "@/utils/authUtils";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";

export interface IcpGenerateStatus {
  hasData: boolean;
  computedAt: string | null;
  iicpCount: number;
  sicpCount: number;
}

interface UseIcpGenerateStatusResult {
  status: IcpGenerateStatus | null;
  isLoading: boolean;
  refetch: () => void;
}

export function useIcpGenerateStatus(): UseIcpGenerateStatusResult {
  const [status, setStatus] = useState<IcpGenerateStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetch_ = useCallback(async () => {
    setIsLoading(true);
    try {
      const headers = { authToken: localStorage.getItem("authToken") || "" };
      const res = await fetch(
        `${API_BASE_URL}/api/Icp/${API_ENDPOINTS.ICP_SIMPLE_STATUS}`,
        { method: "GET", headers }
      );

      if (res.status === 401) {
        handleAuthFailure();
        return;
      }
      if (!res.ok) return;

      const data: IcpGenerateStatus = await res.json();
      setStatus(data);
    } catch {
      // status is non-critical — silently ignore errors
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch_();
  }, [fetch_]);

  return { status, isLoading, refetch: fetch_ };
}
