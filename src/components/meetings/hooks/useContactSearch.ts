import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { API_BASE_URL, SearchContacts } from "@/lib/utils";

export type SearchScope = "account" | "my" | "all";

export interface ContactSearchResult {
  id: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  email?: string;
  companyName?: string;
  companyId?: string;
}

// Loose shape of the server response — defensive parsing because the search
// endpoint returns various wrappers across the codebase.
interface SearchResponseItem {
  id?: string;
  contactId?: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  fullName?: string;
  name?: string;
  email?: string;
  companyName?: string;
  company?: string;
  companyId?: string;
}

function normalize(item: SearchResponseItem): ContactSearchResult | null {
  const id = item.id || item.contactId;
  if (!id) return null;
  return {
    id,
    firstName: item.firstName,
    lastName: item.lastName,
    displayName: item.displayName || item.fullName || item.name,
    email: item.email,
    companyName: item.companyName || item.company,
    companyId: item.companyId,
  };
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

interface UseContactSearchOptions {
  query: string;
  scope: SearchScope;
  accountId?: string;
  ownerId?: string;
  enabled?: boolean;
}

// SAL-435 — debounced contact search backed by the existing SearchContacts
// endpoint. Scope filtering is best-effort on the frontend until backend
// adds first-class accountId/ownerId support.
export function useContactSearch({
  query,
  scope,
  accountId,
  ownerId,
  enabled = true,
}: UseContactSearchOptions) {
  const debouncedQuery = useDebounce(query.trim(), 300);

  return useQuery<ContactSearchResult[]>({
    queryKey: ["otherAttendeeContactSearch", debouncedQuery, scope, accountId, ownerId],
    enabled: enabled && debouncedQuery.length >= 2,
    queryFn: async () => {
      const authToken = localStorage.getItem("authToken") || "";
      const url = `${API_BASE_URL}/${SearchContacts}?query=${encodeURIComponent(debouncedQuery)}&page=1&pageSize=20`;
      const response = await fetch(url, {
        method: "GET",
        headers: { authToken, "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error(`Search failed: ${response.status}`);
      const data = await response.json();
      const items: SearchResponseItem[] = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.contacts)
        ? data.contacts
        : Array.isArray(data?.data?.contacts)
        ? data.data.contacts
        : [];
      const normalized = items
        .map(normalize)
        .filter((c): c is ContactSearchResult => c !== null);

      // Best-effort client-side scope filter while backend lacks native filters.
      if (scope === "account" && accountId) {
        return normalized.filter((c) => c.companyId === accountId);
      }
      // "my" scope returns the same payload as "all" right now — the search
      // endpoint doesn't surface contact ownership. The dialog hides the
      // "My Contacts" toggle option for this reason; this branch stays here
      // so the type is exhaustive and re-enabling is a one-line change once
      // backend adds ownerId.
      return normalized;
    },
  });
}
