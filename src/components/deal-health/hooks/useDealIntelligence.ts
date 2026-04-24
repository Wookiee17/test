import { useState, useEffect, useCallback } from "react";
import { handleAuthFailure } from "@/utils/authUtils";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import type { DealIntelligenceDto } from "@/types/dealIntelligence";

interface UseDealIntelligenceResult {
  intelligence: DealIntelligenceDto | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useDealIntelligence(
  dealId: string | null | undefined
): UseDealIntelligenceResult {
  const [intelligence, setIntelligence] = useState<DealIntelligenceDto | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchIntelligence = useCallback(async () => {
    if (!dealId) return;

    setIsLoading(true);
    setError(null);

    try {
      const headers: Record<string, string> = {
        authToken: localStorage.getItem("authToken") || "",
      };

      const res = await fetch(
        `${API_BASE_URL}/api/deals/${API_ENDPOINTS.DEAL_INTELLIGENCE}/${dealId}/intelligence`,
        { method: "GET", headers }
      );

      if (res.status === 401) {
        handleAuthFailure();
        return;
      }

      if (!res.ok) {
        throw new Error(`Failed to load deal intelligence (${res.status})`);
      }

      const data: DealIntelligenceDto = await res.json();
      setIntelligence(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load deal intelligence"
      );
    } finally {
      setIsLoading(false);
    }
  }, [dealId]);

  useEffect(() => {
    fetchIntelligence();
  }, [fetchIntelligence]);

  return { intelligence, isLoading, error, refetch: fetchIntelligence };
}
