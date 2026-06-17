import { useState, useEffect, useCallback } from "react";
import { useContactCardData } from "@/components/contact/hooks/useContactCardData";
import { API_BASE_URL, GetDealAssociatedContacts } from "@/lib/utils";
import type { DealAssociatedContact, DealAssociatedContactsResponse } from "@/types";

const CARD_TYPE = "dealAssociatedContacts";
const PAGE_SIZE = 20;

interface DealAssociatedContactsCacheData {
  contacts: DealAssociatedContact[];
  totalCount: number;
  hasNextPage: boolean;
}

interface UseDealAssociatedContactsReturn {
  contacts: DealAssociatedContact[];
  totalCount: number;
  hasNextPage: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  isFetchingMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
}

function normalizeContact(row: any): DealAssociatedContact | null {
  if (!row) return null;
  const contactId = row.contactId ?? row.id ?? "";
  if (!contactId) return null;
  const rawName =
    row.name ??
    row.displayName ??
    `${row.firstName ?? ""} ${row.lastName ?? ""}`.trim();
  const email = row.email ?? "";
  return {
    contactId: String(contactId),
    name: rawName || (email ? String(email).split("@")[0] : "Unknown Contact"),
    email,
    jobTitle: row.jobTitle ?? row.designation ?? row.title ?? null,
    linkedin: row.linkedin ?? row.linkedInUrl ?? "",
  };
}

function normalizeRows(json: DealAssociatedContactsResponse | any): DealAssociatedContact[] {
  const rows: any[] = Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.contacts)
    ? json.contacts
    : [];
  return rows.map(normalizeContact).filter(Boolean) as DealAssociatedContact[];
}

function errorMessageForStatus(status: number): string {
  if (status === 401) return "Authentication required. Please sign in again.";
  if (status === 404) return "Deal not found.";
  if (status === 400) return "Invalid deal. Unable to load contacts.";
  return "Unable to load contacts. Please try again.";
}

export function useDealAssociatedContacts(
  dealId: string
): UseDealAssociatedContactsReturn {
  const [allContacts, setAllContacts] = useState<DealAssociatedContact[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [initializedForDeal, setInitializedForDeal] = useState<string | null>(null);

  const { data, isLoading, isRefreshing, error } =
    useContactCardData<DealAssociatedContactsCacheData>({
      contactId: dealId,
      cardType: CARD_TYPE,
      enabled: !!dealId,
      fetchFn: async (signal) => {
        const url = `${API_BASE_URL}/${GetDealAssociatedContacts}/deals/${dealId}/contacts?page=1&pageSize=${PAGE_SIZE}`;
        const res = await fetch(url, {
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "content-type": "application/json",
          },
          signal,
        });
        if (!res.ok) throw new Error(errorMessageForStatus(res.status));
        const json: DealAssociatedContactsResponse = await res.json();
        return {
          contacts: normalizeRows(json),
          totalCount: json.totalCount ?? 0,
          hasNextPage: json.hasNextPage ?? false,
        };
      },
    });

  useEffect(() => {
    if (!data) return;

    if (dealId !== initializedForDeal) {
      setAllContacts(data.contacts);
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
      setCurrentPage(1);
      setInitializedForDeal(dealId);
    } else if (currentPage === 1) {
      setAllContacts(data.contacts);
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
    } else {
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
    }
  }, [data, dealId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = useCallback(async () => {
    if (!hasNextPage || isFetchingMore || !dealId) return;
    setIsFetchingMore(true);
    try {
      const nextPage = currentPage + 1;
      const url = `${API_BASE_URL}/${GetDealAssociatedContacts}/deals/${dealId}/contacts?page=${nextPage}&pageSize=${PAGE_SIZE}`;
      const res = await fetch(url, {
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "content-type": "application/json",
        },
      });
      if (!res.ok) return; // silently fail on pagination error — user can scroll again
      const json: DealAssociatedContactsResponse = await res.json();
      setAllContacts((prev) => [...prev, ...normalizeRows(json)]);
      setHasNextPage(json.hasNextPage ?? false);
      setTotalCount(json.totalCount ?? 0);
      setCurrentPage(nextPage);
    } catch {
      // silently fail on pagination error
    } finally {
      setIsFetchingMore(false);
    }
  }, [hasNextPage, isFetchingMore, dealId, currentPage]);

  return {
    contacts: allContacts,
    totalCount,
    hasNextPage,
    isLoading,
    isRefreshing,
    isFetchingMore,
    error,
    loadMore,
  };
}
