import { useState, useEffect, useCallback, useRef } from "react";
import { ActivityDrawerSelection, ContactTimelineItem } from "@/types";
import { API_BASE_URL } from "@/lib/utils";
import { saveContactTimelineCache, getContactTimelineCache } from "@/utils/indexedDB";

export interface UseActivityDrawerDataResult {
  items: ContactTimelineItem[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
}

const PAGE_SIZE = 15;

function activityTypeToParam(activityType: string): string {
  switch (activityType) {
    case "email-sent":
    case "email-received":
      return "email";
    case "dm":
      return "dm";
    case "meetings":
      return "meeting";
    default:
      return "";
  }
}

interface RawTimelineItem {
  id?: string;
  sourceId?: string;
  source?: number;
  type?: number;
  timestamp?: string | number;
  title?: string;
  subject?: string;
  preview?: string;
  direction?: string;
  fromName?: string;
  from?: string | { name?: string; address?: string };
  link?: string;
  crmRedirectUrl?: string | null;
}

interface FetchResult {
  items: ContactTimelineItem[];
  hasMore: boolean;
}

async function fetchPage(
  selection: ActivityDrawerSelection,
  dealId: string,
  page: number,
  signal?: AbortSignal
): Promise<FetchResult> {
  const authToken = localStorage.getItem("authToken") || "";
  const { contactId, activityType } = selection;

  const typesParam = activityTypeToParam(activityType);
  const params = new URLSearchParams({
    dealId,
    contactIds: contactId,
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
  if (typesParam) params.set("types", typesParam);

  const res = await fetch(`${API_BASE_URL}/117FED7D?${params.toString()}`, {
    headers: { authToken },
    signal,
  });
  if (!res.ok) throw new Error(`${res.status}`);
  const json = await res.json();

  const rawItems: RawTimelineItem[] = json.items || json.data || json.entries || [];
  const apiHasMore: boolean = !!json.hasMore;

  const mapped = rawItems.map((item, idx): ContactTimelineItem => {
    const ts =
      typeof item.timestamp === "number"
        ? item.timestamp
        : item.timestamp
          ? new Date(item.timestamp).getTime()
          : Date.now();

    const fromName =
      typeof item.from === "string"
        ? item.from
        : item.from
          ? (item.from as { name?: string; address?: string }).name ||
            (item.from as { name?: string; address?: string }).address
          : item.fromName;

    return {
      id: item.sourceId || item.id || `item-${idx}`,
      type: activityType,
      timestamp: ts,
      subject: item.title || item.subject,
      preview: item.preview,
      link: item.crmRedirectUrl || item.link,
      fromName,
      source: item.source,
      typeEnum: item.type,
    };
  });

  let filtered = mapped;
  if (activityType === "email-sent") {
    filtered = mapped.filter((_, i) => {
      const dir = (rawItems[i].direction || "").toLowerCase();
      return dir === "sent" || dir === "outbound";
    });
  } else if (activityType === "email-received") {
    filtered = mapped.filter((_, i) => {
      const dir = (rawItems[i].direction || "").toLowerCase();
      return dir === "received" || dir === "inbound" || dir === "";
    });
  }

  return { items: filtered, hasMore: apiHasMore };
}

export function useActivityDrawerData(
  selection: ActivityDrawerSelection | null,
  dealId: string
): UseActivityDrawerDataResult {
  const [items, setItems] = useState<ContactTimelineItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pageRef = useRef(1);
  const loadingMoreRef = useRef(false);

  // Initial load when selection changes
  useEffect(() => {
    if (!selection) {
      setItems([]);
      setError(null);
      setHasMore(false);
      pageRef.current = 1;
      return;
    }

    pageRef.current = 1;
    setItems([]);
    setHasMore(false);

    const cacheKey = `contact_timeline_${selection.contactId}_${selection.activityType}`;
    const controller = new AbortController();
    let cancelled = false;

    async function loadFirst() {
      setIsLoading(true);
      setError(null);

      const cached = await getContactTimelineCache<ContactTimelineItem>(cacheKey);
      if (cached && !cancelled) {
        setItems(cached);
        setHasMore(cached.length >= PAGE_SIZE);
        setIsLoading(false);
        return;
      }

      try {
        const { items: data, hasMore: more } = await fetchPage(selection!, dealId, 1, controller.signal);
        if (!cancelled) {
          setItems(data);
          setHasMore(more);
          await saveContactTimelineCache(cacheKey, data);
        }
      } catch (err: any) {
        if (!cancelled && err?.name !== "AbortError") {
          setError("Failed to load activity.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadFirst();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [selection?.contactId, selection?.activityType, dealId]);

  const loadMore = useCallback(() => {
    if (!selection || loadingMoreRef.current || !hasMore) return;

    const nextPage = pageRef.current + 1;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);

    fetchPage(selection, dealId, nextPage)
      .then(({ items: more, hasMore: stillMore }) => {
        pageRef.current = nextPage;
        setItems((prev) => [...prev, ...more]);
        setHasMore(stillMore);
      })
      .catch(() => { /* silently ignore load-more errors */ })
      .finally(() => {
        loadingMoreRef.current = false;
        setIsLoadingMore(false);
      });
  }, [selection, dealId, hasMore]);

  return { items, isLoading, isLoadingMore, error, hasMore, loadMore };
}
