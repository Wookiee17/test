import { useState, useEffect, useCallback, useRef } from "react";
import { ActivityType, ContactTimelineItem, PastActivitiesFilter } from "@/types";
import { API_BASE_URL } from "@/lib/utils";

export interface UsePastActivitiesResult {
  items: ContactTimelineItem[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  retry: () => void;
}

const DEFAULT_PAGE_SIZE = 5;
const MODAL_PAGE_SIZE = 15;

// types param values for 117FED7D
const ACTIVITY_TYPE_PARAM: Record<ActivityType, string> = {
  "email-sent":     "EmailSent",
  "email-received": "EmailReceived",
  "dm":             "Dm,VoiceNote,VideoNote",
  "meetings":       "Meeting",
  "calls":          "Call",
  "tasks":          "Task",
  "notes":          "Note",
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
  authoredByUserId?: string | null;
  providerId?: string | null;
}

function rawToActivityType(source?: number, typeEnum?: number, direction?: string, title?: string): ActivityType {
  // 0=EmailSent, 1=EmailReceived, 2=Dm, 3=Call, 4=Meeting, 5=Task, 6=Note, 7=VoiceNote, 8=VideoNote
  if (typeEnum === 1) return "email-received";
  if (typeEnum === 2) return "dm";
  if (typeEnum === 3) return "calls";
  if (typeEnum === 4) return "meetings";
  if (typeEnum === 5) return "tasks";
  if (typeEnum === 6) return "notes";
  if (typeEnum === 7) return "dm"; // VoiceNote grouped with DM
  if (typeEnum === 8) return "dm"; // VideoNote grouped with DM
  if (typeEnum === 0) {
    const dir = (direction || "").toLowerCase();
    if (dir === "received" || dir === "inbound") return "email-received";
    return "email-sent";
  }
  // Fallback: use title field to determine type
  const t = (title || "").toLowerCase();
  if (t.startsWith("dm") || t === "direct message") return "dm";
  if (t === "meeting" || t === "meetings") return "meetings";
  if (t === "task" || t === "tasks") return "tasks";
  if (t === "note" || t === "notes") return "notes";
  if (t === "call" || t === "calls") return "calls";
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

  // Derive direction from authoredByUserId if direction field is null
  let resolvedDirection = item.direction;
  if (!resolvedDirection && item.authoredByUserId) {
    const currentUserId = localStorage.getItem("userId");
    resolvedDirection = item.authoredByUserId === currentUserId ? "sent" : "received";
  }

  return {
    id: item.id?.startsWith("CRM:") ? item.id : (item.sourceId || item.id || `item-${idx}`),
    type: rawToActivityType(item.source, item.type, resolvedDirection, item.title),
    timestamp: ts,
    subject: item.title || item.subject,
    preview: item.preview,
    link: item.crmRedirectUrl || item.link,
    fromName,
    source: item.source,
    typeEnum: item.type,
    providerId: item.providerId || undefined,
  };
}


async function fetchActivityPage(
  dealId: string,
  allContactIds: string[],
  filter: PastActivitiesFilter,
  page: number,
  pageSize: number,
  signal?: AbortSignal
): Promise<{ items: ContactTimelineItem[]; hasMore: boolean }> {
  const authToken = localStorage.getItem("authToken") || "";

  // Use filter-selected contacts if set, otherwise send all People You Know contact IDs
  const ids = filter.contactIds.length > 0 ? filter.contactIds : allContactIds;

  const params = new URLSearchParams({
    dealId,
    page: String(page),
  });
  if (ids.length > 0) params.set("contactIds", ids.join(","));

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

  return { items: mapped, hasMore: apiHasMore };
}

export function usePastActivities(
  dealId: string,
  contactIds: string[],
  filter: PastActivitiesFilter,
  pageSize: number = DEFAULT_PAGE_SIZE,
  enabled: boolean = true,
  refreshKey: number = 0
): UsePastActivitiesResult {
  const [items, setItems] = useState<ContactTimelineItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pageRef = useRef(1);
  const loadingMoreRef = useRef(false);
  const [retryCount, setRetryCount] = useState(0);

  const filterKey = `${[...filter.contactIds].sort().join(",")}:${[...filter.activityTypes].sort().join(",")}`;
  const contactIdsKey = contactIds.join(",");

  useEffect(() => {
    if (!enabled) {
      setItems([]);
      setIsLoading(false);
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
  }, [dealId, contactIdsKey, filterKey, pageSize, retryCount, enabled, refreshKey]);

  const loadMore = useCallback(() => {
    if (loadingMoreRef.current || !hasMore) return;

    const nextPage = pageRef.current + 1;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);

    fetchActivityPage(dealId, contactIds, filter, nextPage, pageSize)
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
  }, [dealId, contactIds, filter, pageSize, hasMore]);

  const retry = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

  return { items, isLoading, isLoadingMore, error, hasMore, loadMore, retry };
}

export { DEFAULT_PAGE_SIZE, MODAL_PAGE_SIZE };
