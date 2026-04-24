import { useState, useEffect, useCallback } from "react";
import { handleAuthFailure } from "@/utils/authUtils";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import type {
  DealScoreDto,
  ScoreSnapshotDto,
  DealScoreResponse,
  isDealScoreDto,
} from "@/types/dealScore";

interface UseDealScoreResult {
  score: DealScoreDto | null;
  status: string | null; // "pending" | "closed_won" | "closed_lost" when no score
  history: ScoreSnapshotDto[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useDealScore(dealId: string | null | undefined): UseDealScoreResult {
  const [score, setScore] = useState<DealScoreDto | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [history, setHistory] = useState<ScoreSnapshotDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchScore = useCallback(async () => {
    if (!dealId) return;

    setIsLoading(true);
    setError(null);

    try {
      const headers: Record<string, string> = {
        authToken: localStorage.getItem("authToken") || "",
      };

      // Fetch score and history in parallel
      const [scoreRes, historyRes] = await Promise.all([
        fetch(
          `${API_BASE_URL}/api/deals/${API_ENDPOINTS.DEAL_SCORE}/${dealId}/score`,
          { method: "GET", headers }
        ),
        fetch(
          `${API_BASE_URL}/api/deals/${API_ENDPOINTS.DEAL_SCORE_HISTORY}/${dealId}/score/history`,
          { method: "GET", headers }
        ),
      ]);

      if (scoreRes.status === 401 || historyRes.status === 401) {
        handleAuthFailure();
        return;
      }

      if (!scoreRes.ok) throw new Error(`Failed to load deal score (${scoreRes.status})`);

      const scoreData: DealScoreResponse = await scoreRes.json();

      if ("compositeScore" in scoreData) {
        setScore(scoreData as DealScoreDto);
        setStatus(null);
      } else {
        setScore(null);
        setStatus((scoreData as { status: string }).status);
      }

      if (historyRes.ok) {
        const historyData: ScoreSnapshotDto[] = await historyRes.json();
        setHistory(historyData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load deal score");
    } finally {
      setIsLoading(false);
    }
  }, [dealId]);

  useEffect(() => {
    fetchScore();
  }, [fetchScore]);

  return { score, status, history, isLoading, error, refetch: fetchScore };
}
