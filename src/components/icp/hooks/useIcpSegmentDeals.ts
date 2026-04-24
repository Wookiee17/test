import { useState, useEffect, useCallback } from "react";
import { handleAuthFailure } from "@/utils/authUtils";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";

export interface IcpSegmentDealItem {
  id: string;
  crmDealId: string | null;
  name: string | null;
  stage: string;
  isWon: boolean;
  amount: number;
  daysToClose: number | null;
  companyName: string | null;
  industry: string | null;
}

interface DealsResponse {
  items: IcpSegmentDealItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

interface UseIcpSegmentDealsResult {
  deals: IcpSegmentDealItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  isLoading: boolean;
  error: string | null;
  setPage: (p: number) => void;
}

const PAGE_SIZE = 20;

export function useIcpSegmentDeals(segmentId: string | null | undefined): UseIcpSegmentDealsResult {
  const [deals, setDeals] = useState<IcpSegmentDealItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDeals = useCallback(async (currentPage: number) => {
    if (!segmentId) {
      setDeals([]);
      setTotal(0);
      setTotalPages(0);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const headers = { authToken: localStorage.getItem("authToken") || "" };
      const url = `${API_BASE_URL}/api/Icp/${API_ENDPOINTS.ICP_SIMPLE_SEGMENT}/${segmentId}/deals?page=${currentPage}&pageSize=${PAGE_SIZE}`;
      const res = await fetch(url, { method: "GET", headers });

      if (res.status === 401) {
        handleAuthFailure();
        return;
      }
      if (!res.ok) {
        throw new Error(`Failed to load deals (${res.status})`);
      }

      const data: DealsResponse = await res.json();
      setDeals(data.items ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load deals");
    } finally {
      setIsLoading(false);
    }
  }, [segmentId]);

  // Reset to page 1 whenever the segment changes
  useEffect(() => {
    setPage(1);
  }, [segmentId]);

  useEffect(() => {
    fetchDeals(page);
  }, [fetchDeals, page]);

  const handleSetPage = useCallback((p: number) => {
    setPage(p);
  }, []);

  return { deals, total, page, pageSize: PAGE_SIZE, totalPages, isLoading, error, setPage: handleSetPage };
}
