import { useState, useEffect, useCallback } from "react";
import { useContactCardData } from "@/components/contact/hooks/useContactCardData";
import { API_BASE_URL } from "@/lib/utils";
import type { CompanyAssociatedContact, CompanyAssociatedContactsResponse } from "@/types";

const CARD_TYPE = "companyAssociatedContacts";
const PAGE_SIZE = 20;

interface CompanyAssociatedContactsCacheData {
  contacts: CompanyAssociatedContact[];
  totalCount: number;
  hasNextPage: boolean;
}

interface UseCompanyAssociatedContactsReturn {
  contacts: CompanyAssociatedContact[];
  totalCount: number;
  hasNextPage: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  isFetchingMore: boolean;
  error: string | null;
  loadMore: () => Promise<void>;
}

// Tolerant mapping from a raw API row to CompanyAssociatedContact.
// Field names are not yet confirmed against the live B1D6E3A7 endpoint (see tasks T004),
// so we accept the common aliases the rest of the codebase already handles.
// Returns null for rows without a usable id — those are skipped.
function normalizeContact(row: any): CompanyAssociatedContact | null {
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
    name: rawName || (email ? String(email).split("@")[0] : "no name"),
    email,
    jobTitle: row.jobTitle ?? row.designation ?? row.title ?? null,
    linkedin: row.linkedin ?? row.linkedInUrl ?? "",
  };
}

function normalizeRows(json: CompanyAssociatedContactsResponse | any): CompanyAssociatedContact[] {
  const rows: any[] = Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.contacts)
    ? json.contacts
    : [];
  return rows.map(normalizeContact).filter(Boolean) as CompanyAssociatedContact[];
}

export function useCompanyAssociatedContacts(
  companyId: string
): UseCompanyAssociatedContactsReturn {
  const [allContacts, setAllContacts] = useState<CompanyAssociatedContact[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [initializedForCompany, setInitializedForCompany] = useState<string | null>(null);

  // Reuse the existing per-card SWR engine; companyId is treated as the generic cache id.
  const { data, isLoading, isRefreshing, error } =
    useContactCardData<CompanyAssociatedContactsCacheData>({
      contactId: companyId,
      cardType: CARD_TYPE,
      enabled: !!companyId,
      fetchFn: async (signal) => {
        const url = `${API_BASE_URL}/B1D6E3A7/companies/${companyId}/associated-contacts?page=1&pageSize=${PAGE_SIZE}`;
        const res = await fetch(url, {
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "content-type": "application/json",
          },
          signal,
        });
        if (!res.ok) throw new Error(`Failed to fetch associated contacts: ${res.status}`);
        const json: CompanyAssociatedContactsResponse = await res.json();
        return {
          contacts: normalizeRows(json),
          totalCount: json.totalCount ?? 0,
          hasNextPage: json.hasNextPage ?? false,
        };
      },
    });

  // Sync page-1 data from cache/SWR — preserve infinite-scroll pages beyond page 1
  useEffect(() => {
    if (!data) return;

    if (companyId !== initializedForCompany) {
      // New company: full reset to page-1 data
      setAllContacts(data.contacts);
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
      setCurrentPage(1);
      setInitializedForCompany(companyId);
    } else if (currentPage === 1) {
      // SWR refresh while still on page 1: replace
      setAllContacts(data.contacts);
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
    } else {
      // SWR refresh while on page 2+: update metadata only, keep accumulated list
      setTotalCount(data.totalCount);
      setHasNextPage(data.hasNextPage);
    }
  }, [data, companyId]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadMore = useCallback(async () => {
    if (!hasNextPage || isFetchingMore || !companyId) return;
    setIsFetchingMore(true);
    try {
      const nextPage = currentPage + 1;
      const url = `${API_BASE_URL}/B1D6E3A7/companies/${companyId}/associated-contacts?page=${nextPage}&pageSize=${PAGE_SIZE}`;
      const res = await fetch(url, {
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "content-type": "application/json",
        },
      });
      if (!res.ok) throw new Error(`Failed to load more contacts: ${res.status}`);
      const json: CompanyAssociatedContactsResponse = await res.json();
      setAllContacts((prev) => [...prev, ...normalizeRows(json)]);
      setHasNextPage(json.hasNextPage ?? false);
      setTotalCount(json.totalCount ?? 0);
      setCurrentPage(nextPage);
    } catch {
      // silently fail on pagination error — user can scroll again to retry
    } finally {
      setIsFetchingMore(false);
    }
  }, [hasNextPage, isFetchingMore, companyId, currentPage]);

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
