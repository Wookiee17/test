import { useState, useEffect, useCallback } from "react";
import { useContactCardData } from "./useContactCardData";
import { API_BASE_URL } from "@/lib/utils";
import type { ContactAssociatedCompany, ContactCompaniesResponse } from "@/types";

const CARD_TYPE = "contactCompanies";
const PAGE_SIZE = 20;

interface ContactCompaniesCacheData {
  companies: ContactAssociatedCompany[];
  totalCount: number;
  hasNextPage: boolean;
}

// API returns companyDomain; type uses domain. Accept both.
function normalizeCompany(row: any): ContactAssociatedCompany {
  return {
    companyId: String(row.companyId ?? row.id ?? ""),
    companyName: row.companyName ?? row.name ?? "",
    domain: row.domain ?? row.companyDomain ?? null,
    role: row.role ?? null,
    associatedAt: row.associatedAt ?? null,
  };
}

interface UseContactCompaniesReturn {
  companies: ContactAssociatedCompany[];
  totalCount: number;
  hasNextPage: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  isFetchingMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
}

export function useContactCompanies(contactId: string): UseContactCompaniesReturn {
  const [allCompanies, setAllCompanies] = useState<ContactAssociatedCompany[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [initializedForContact, setInitializedForContact] = useState<string | null>(null);

  const { data, isLoading, isRefreshing, error } =
    useContactCardData<ContactCompaniesCacheData>({
      contactId,
      cardType: CARD_TYPE,
      enabled: !!contactId,
      fetchFn: async (signal) => {
        const url = `${API_BASE_URL}/E7B4C3D9/contacts/${contactId}/companies?page=1&pageSize=${PAGE_SIZE}`;
        const res = await fetch(url, {
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "content-type": "application/json",
          },
          signal,
        });
        if (!res.ok) throw new Error(`Failed to fetch companies: ${res.status}`);
        const json: ContactCompaniesResponse = await res.json();
        return {
          companies: (json.data ?? []).map(normalizeCompany),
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
      setAllCompanies(data.companies);
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
      setCurrentPage(1);
      setInitializedForContact(contactId);
    } else if (currentPage === 1) {
      // SWR refresh while still on page 1: replace
      setAllCompanies(data.companies);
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
      const url = `${API_BASE_URL}/E7B4C3D9/contacts/${contactId}/companies?page=${nextPage}&pageSize=${PAGE_SIZE}`;
      const res = await fetch(url, {
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "content-type": "application/json",
        },
      });
      if (!res.ok) throw new Error(`Failed to load more companies: ${res.status}`);
      const json: ContactCompaniesResponse = await res.json();
      setAllCompanies((prev) => [...prev, ...(json.data ?? []).map(normalizeCompany)]);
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
    companies: allCompanies,
    totalCount,
    hasNextPage,
    isLoading,
    isRefreshing,
    isFetchingMore,
    error,
    loadMore,
  };
}
