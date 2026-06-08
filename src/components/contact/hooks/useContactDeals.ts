import { useState, useEffect, useCallback } from "react";
import { useContactCardData } from "./useContactCardData";
import { API_BASE_URL } from "@/lib/utils";
import type { ContactAssociatedDeal, ContactDealsResponse } from "@/types";

const CARD_TYPE = "contactDeals";
const PAGE_SIZE = 20;

interface ContactDealsCacheData {
  deals: ContactAssociatedDeal[];
  totalCount: number;
  hasNextPage: boolean;
}

interface UseContactDealsReturn {
  deals: ContactAssociatedDeal[];
  totalCount: number;
  hasNextPage: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  isFetchingMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
}

export function useContactDeals(contactId: string): UseContactDealsReturn {
  const [allDeals, setAllDeals] = useState<ContactAssociatedDeal[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [initializedForContact, setInitializedForContact] = useState<string | null>(null);

  const { data, isLoading, isRefreshing, error } =
    useContactCardData<ContactDealsCacheData>({
      contactId,
      cardType: CARD_TYPE,
      enabled: !!contactId,
      fetchFn: async (signal) => {
        const url = `${API_BASE_URL}/F3A9B2C6/contacts/${contactId}/deals?page=1&pageSize=${PAGE_SIZE}`;
        const res = await fetch(url, {
          headers: {
            authtoken: localStorage.getItem("authToken") || "",
            "content-type": "application/json",
          },
          signal,
        });
        if (!res.ok) throw new Error(`Failed to fetch deals: ${res.status}`);
        const json: ContactDealsResponse = await res.json();
        return {
          deals: json.data ?? [],
          totalCount: json.totalCount ?? 0,
          hasNextPage: json.hasNextPage ?? false,
        };
      },
    });

  // Sync page-1 data from cache/SWR — preserve infinite-scroll pages beyond page 1
  useEffect(() => {
    if (!data) return;

    if (contactId !== initializedForContact) {
      // New contact: full reset to page 1 data
      setAllDeals(data.deals);
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
      setCurrentPage(1);
      setInitializedForContact(contactId);
    } else if (currentPage === 1) {
      // SWR refresh while still on page 1: replace
      setAllDeals(data.deals);
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
    } else {
      // SWR refresh while on page 2+: update metadata only, keep accumulated list
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
    }
  }, [data, contactId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = useCallback(async () => {
    if (!hasNextPage || isFetchingMore || !contactId) return;
    setIsFetchingMore(true);
    try {
      const nextPage = currentPage + 1;
      const url = `${API_BASE_URL}/F3A9B2C6/contacts/${contactId}/deals?page=${nextPage}&pageSize=${PAGE_SIZE}`;
      const res = await fetch(url, {
        headers: {
          authtoken: localStorage.getItem("authToken") || "",
          "content-type": "application/json",
        },
      });
      if (!res.ok) throw new Error(`Failed to load more deals: ${res.status}`);
      const json: ContactDealsResponse = await res.json();
      setAllDeals((prev) => [...prev, ...(json.data ?? [])]);
      setHasNextPage(json.hasNextPage ?? false);
      setTotalCount(json.totalCount ?? 0);
      setCurrentPage(nextPage);
    } catch {
      // silently fail on pagination error — user can scroll again to retry
    } finally {
      setIsFetchingMore(false);
    }
  }, [hasNextPage, isFetchingMore, contactId, currentPage]);

  return {
    deals: allDeals,
    totalCount,
    hasNextPage,
    isLoading,
    isRefreshing,
    isFetchingMore,
    error,
    loadMore,
  };
}
