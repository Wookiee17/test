import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API_BASE_URL } from "@/lib/utils";
import type {
  MeetingSearchQuery,
  MeetingSearchResult,
  MeetingSearchPagination,
  MeetingSearchResponse,
} from "@/types";

// ─── Debounce helper (same pattern as useContactSearch.ts) ───────────────────
function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

// ─── Build URL params from query state ──────────────────────────────────────
function buildSearchParams(query: MeetingSearchQuery, debouncedText: string): URLSearchParams {
  const params = new URLSearchParams();

  if (debouncedText.length >= 2) {
    params.set("q", debouncedText);
  }

  params.set("page", String(query.page));
  params.set("limit", String(query.limit));

  return params;
}

// ─── Hook return shape ────────────────────────────────────────────────────────
export interface UseMeetingSearchReturn {
  allResults: MeetingSearchResult[];
  pagination: MeetingSearchPagination | null;
  isLoading: boolean;
  isError: boolean;
  hasMore: boolean;
  loadMore: () => void;
  refetch: () => void;
}

// ─── useMeetingSearch ────────────────────────────────────────────────────────
/**
 * SAL-451 — Debounced server-side meeting search backed by endpoint C9D3A7F1.
 *
 * - 300 ms debounce on text input
 * - ≥ 2 character minimum before any API call fires
 * - Accumulates pages into `allResults`; resets on text change
 * - Exposes `loadMore()` to fetch the next page
 */
export function useMeetingSearch(query: MeetingSearchQuery): UseMeetingSearchReturn {
  const debouncedText = useDebounce(query.text.trim(), 300);

  // Only fire when ≥ 2 chars typed — empty input shows the default accordion list
  const shouldSearch = debouncedText.length >= 2;

  // Accumulated results across pages
  const [allResults, setAllResults] = useState<MeetingSearchResult[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Reset accumulation when the search text changes
  const [lastSearchKey, setLastSearchKey] = useState(debouncedText);

  if (debouncedText !== lastSearchKey) {
    setLastSearchKey(debouncedText);
    setCurrentPage(1);
    setAllResults([]);
  }

  const effectivePage = debouncedText === lastSearchKey ? currentPage : 1;

  const queryResult = useQuery<MeetingSearchResponse>({
    queryKey: ["meeting-search", debouncedText, effectivePage, query.limit],
    enabled: shouldSearch,
    queryFn: async () => {
      const authToken = localStorage.getItem("authToken") || "";
      const params = buildSearchParams({ ...query, page: effectivePage }, debouncedText);
      const url = `${API_BASE_URL}/C9D3A7F1?${params.toString()}`;
      const response = await fetch(url, {
        method: "GET",
        headers: { authToken, "Content-Type": "application/json" },
      });
      if (response.status === 401) {
        // Redirect to login on auth failure
        localStorage.removeItem("authToken");
        window.location.href = "/login";
        throw new Error("Unauthorized");
      }
      if (!response.ok) {
        throw new Error(`Meeting search failed: ${response.status}`);
      }
      return response.json() as Promise<MeetingSearchResponse>;
    },
    staleTime: 30_000,
    placeholderData: (prev) => prev, // keep previous data visible while reloading (stale-while-revalidating)
  });

  // Accumulate pages as they arrive
  useEffect(() => {
    if (queryResult.data) {
      const incoming = queryResult.data.data ?? [];
      if (effectivePage === 1) {
        setAllResults(incoming);
      } else {
        setAllResults((prev) => [...prev, ...incoming]);
      }
    }
  }, [queryResult.data, effectivePage]);

  const pagination = queryResult.data?.pagination ?? null;
  const hasMore = pagination ? pagination.page < pagination.totalPages : false;

  const loadMore = () => {
    if (hasMore && !queryResult.isFetching) {
      setCurrentPage((p) => p + 1);
    }
  };

  return {
    allResults,
    pagination,
    isLoading: queryResult.isLoading || queryResult.isFetching,
    isError: queryResult.isError,
    hasMore,
    loadMore,
    refetch: queryResult.refetch,
  };
}
