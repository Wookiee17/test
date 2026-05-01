import { useState, useEffect, useCallback, useRef } from "react";
import { ActivityType, ContactTimelineItem, PastActivitiesFilter } from "@/types";
import { API_BASE_URL } from "@/lib/utils";

export interface UsePastActivitiesResult {
  items: ContactTimelineItem[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  retry: () => void;
}

const DEFAULT_PAGE_SIZE = 5;
const MODAL_PAGE_SIZE = 15;

// types param values for 117FED7D: email, dm, meeting, call
const ACTIVITY_TYPE_PARAM: Record<ActivityType, string> = {
  "email-sent":     "email",
  "email-received": "email",
  "dm":             "Dm,VoiceNote,VideoNote",
  "meetings":       "meeting",
  "calls":          "call",
};

function buildTypesParam(activityTypes: ActivityType[]): string | null {
  if (activityTypes.length === 0) return null;
  const unique = [...new Set(activityTypes.map((t) => ACTIVITY_TYPE_PARAM[t]))];
  return unique.join(",");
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

function rawToActivityType(source?: number, typeEnum?: number, direction?: string): ActivityType {
  if (typeEnum === 1) return "dm";
  if (typeEnum === 6) return "dm"; // VoiceNote grouped with DM
  if (typeEnum === 7) return "dm"; // VideoNote grouped with DM
  if (typeEnum === 2) return "calls";
  if (typeEnum === 3) return "meetings";
  // Email (typeEnum=0 or unknown): derive sent vs received from direction
  const dir = (direction || "").toLowerCase();
  if (dir === "sent" || dir === "outbound") return "email-sent";
  return "email-received";
}

function mapRawItem(item: RawTimelineItem, idx: number): ContactTimelineItem {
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
    type: rawToActivityType(item.source, item.type, item.direction),
    timestamp: ts,
    subject: item.title || item.subject,
    preview: item.preview,
    link: item.crmRedirectUrl || item.link,
    fromName,
    source: item.source,
    typeEnum: item.type,
  };
}

function applyDirectionFilter(
  mapped: ContactTimelineItem[],
  rawItems: RawTimelineItem[],
  direction: "sent" | "received"
): ContactTimelineItem[] {
  return mapped.filter((_, i) => {
    // Only apply direction filter to email items (type enum = 0)
    if (rawItems[i]?.type !== 0) return true;
    const dir = (rawItems[i]?.direction || "").toLowerCase();
    if (direction === "sent") return dir === "sent" || dir === "outbound";
    return dir === "received" || dir === "inbound" || dir === "";
  });
}

async function fetchActivityPage(
  dealId: string,
  contactIds: string[],
  filter: PastActivitiesFilter,
  page: number,
  pageSize: number,
  signal?: AbortSignal
): Promise<{ items: ContactTimelineItem[]; hasMore: boolean }> {
  const authToken = localStorage.getItem("authToken") || "";

  const ids = filter.contactIds.length > 0 ? filter.contactIds : contactIds;
  if (ids.length === 0) return { items: [], hasMore: false };

  const params = new URLSearchParams({
    contactIds: ids.join(","),
    dealId,
    page: String(page),
  });

  const typesParam = buildTypesParam(filter.activityTypes);
  if (typesParam) params.set("types", typesParam);

  const res = await fetch(
    `${API_BASE_URL}/117FED7D?${params.toString()}`,
    { headers: { authToken }, signal }
  );

  if (!res.ok) throw new Error(`${res.status}`);
  const json = await res.json();

  const rawItems: RawTimelineItem[] = json.items || json.data || json.entries || [];
  const apiHasMore: boolean = !!json.hasMore;

  const mapped = rawItems.map((item, idx) => mapRawItem(item, idx));

  // Apply direction filter when exactly one of email-sent / email-received is selected
  const hasSent = filter.activityTypes.includes("email-sent");
  const hasReceived = filter.activityTypes.includes("email-received");
  let filtered = mapped;
  if (hasSent && !hasReceived) {
    filtered = applyDirectionFilter(mapped, rawItems, "sent");
  } else if (hasReceived && !hasSent) {
    filtered = applyDirectionFilter(mapped, rawItems, "received");
  }

  return { items: filtered, hasMore: apiHasMore };
}

export function usePastActivities(
  dealId: string,
  contactIds: string[],
  filter: PastActivitiesFilter,
  pageSize: number = DEFAULT_PAGE_SIZE,
  enabled: boolean = true
): UsePastActivitiesResult {
  const [items, setItems] = useState<ContactTimelineItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pageRef = useRef(1);
  const loadingMoreRef = useRef(false);
  const [retryCount, setRetryCount] = useState(0);

  const filterKey = `${[...filter.contactIds].sort().join(",")}:${[...filter.activityTypes].sort().join(",")}`;
  const contactIdsKey = contactIds.join(",");

  useEffect(() => {
    if (!enabled || contactIds.length === 0) {
      setItems([]);
      setHasMore(false);
      setError(null);
      return;
    }

    pageRef.current = 1;
    setItems([]);
    setHasMore(false);
    setError(null);

    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const { items: data, hasMore: more } = await fetchActivityPage(
          dealId,
          contactIds,
          filter,
          1,
          pageSize,
          controller.signal
        );
        if (!cancelled) {
          setItems(data);
          setHasMore(more);
        }
      } catch (err: any) {
        if (!cancelled && err?.name !== "AbortError") {
          setError("Failed to load activities.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dealId, contactIdsKey, filterKey, pageSize, retryCount, enabled]);

  const loadMore = useCallback(() => {
    if (loadingMoreRef.current || !hasMore || contactIds.length === 0) return;

    const nextPage = pageRef.current + 1;
    loadingMoreRef.current = true;

    fetchActivityPage(dealId, contactIds, filter, nextPage, pageSize)
      .then(({ items: more, hasMore: stillMore }) => {
        pageRef.current = nextPage;
        setItems((prev) => [...prev, ...more]);
        setHasMore(stillMore);
      })
      .catch(() => { /* silently ignore load-more errors */ })
      .finally(() => {
        loadingMoreRef.current = false;
      });
  }, [dealId, contactIds, filter, pageSize, hasMore]);

  const retry = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

  return { items, isLoading, error, hasMore, loadMore, retry };
}

export { DEFAULT_PAGE_SIZE, MODAL_PAGE_SIZE };
