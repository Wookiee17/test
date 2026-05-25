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
    if (query.type === "contact_name") {
      params.set("contact_name", debouncedText);
    } else if (query.type === "account_name") {
      params.set("account_name", debouncedText);
    } else {
      params.set("q", debouncedText);
    }
  }

  if (query.filter !== "all") {
    params.set("filter", query.filter);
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
 * - ≥ 2 character minimum for text-based searches (bypassed for filter-only calls)
 * - Accumulates pages into `allResults`; resets on query/type/filter change
 * - Exposes `loadMore()` to fetch the next page
 */
export function useMeetingSearch(query: MeetingSearchQuery): UseMeetingSearchReturn {
  const debouncedText = useDebounce(query.text.trim(), 300);

  // Determine whether a search call should fire:
  // - text ≥ 2 chars  → fire with text (+ optional filter)
  // - text < 2 chars AND filter active → fire filter-only (no text param)
  // - text < 2 chars AND filter = "all" → do NOT fire (show default list)
  const hasText = debouncedText.length >= 2;
  const hasFilter = query.filter !== "all";
  const shouldSearch = hasText || hasFilter;

  // Accumulated results across pages
  const [allResults, setAllResults] = useState<MeetingSearchResult[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  // Reset accumulation when the meaningful search dimensions change
  const searchKey = `${debouncedText}|${query.type}|${query.filter}`;
  const [lastSearchKey, setLastSearchKey] = useState(searchKey);

  if (searchKey !== lastSearchKey) {
    setLastSearchKey(searchKey);
    setCurrentPage(1);
    setAllResults([]);
  }

  const effectivePage = searchKey === lastSearchKey ? currentPage : 1;

  const queryResult = useQuery<MeetingSearchResponse>({
    queryKey: ["meeting-search", debouncedText, query.type, query.filter, effectivePage, query.limit],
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
