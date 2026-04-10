import { useState, useEffect, useRef, useCallback } from "react";
import { API_BASE_URL } from "@/lib/utils";
import { Contact } from "@/types";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useContactCardData } from "./useContactCardData";
import type {
  TimelineActivityItem,
  ContactTimelineState,
  InteractionPayload,
  EmailPayload,
  MeetingPayload,
  RawEmail,
  RawMeeting,
} from "../timeline/types";

// ─── Normalization helpers (ported from InteractionHistoryCard) ───────────────

const INTERACTION_TIME_KEYS = ["timestamp", "date", "time", "occurredOn", "sentOn", "lastTime", "createdAt", "updatedAt"];
const INTERACTION_TYPE_KEYS = ["type", "channel", "interactionType", "interaction", "name", "lastType"];

function resolveTimestamp(entry: Record<string, unknown>): string {
  for (const key of INTERACTION_TIME_KEYS) {
    if (entry[key] && typeof entry[key] === "string") return entry[key] as string;
  }
  return new Date().toISOString();
}

function resolveInteractionType(entry: Record<string, unknown>): string {
  for (const key of INTERACTION_TYPE_KEYS) {
    if (entry[key] && typeof entry[key] === "string") return (entry[key] as string).toLowerCase();
  }
  return "unknown";
}

function normalizeInteractionHistory(raw: unknown): Array<{ type: string; timestamp: string; raw: Record<string, unknown> }> {
  if (!raw || typeof raw !== "object") return [];
  const entries: Array<{ type: string; timestamp: string; raw: Record<string, unknown> }> = [];
  const arr = Array.isArray(raw) ? raw : (raw as Record<string, unknown[]>).data || (raw as Record<string, unknown[]>).items || [];
  for (const item of arr) {
    if (!item || typeof item !== "object") continue;
    const entry = item as Record<string, unknown>;
    entries.push({
      type: resolveInteractionType(entry),
      timestamp: resolveTimestamp(entry),
      raw: entry,
    });
  }
  return entries;
}

interface TimelineEntry {
  id: string;
  activityType: string;
  activityText: string;
  timestamp: string;
  source: string;
}

function normalizeTimelineEntries(raw: unknown): TimelineEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((e) => e && typeof e === "object") as TimelineEntry[];
}

// ─── Email helpers ────────────────────────────────────────────────────────────

function getEmailId(email: RawEmail): string {
  const id = email.id ?? email.Id ?? email.microsoft_mail_id ?? "";
  return String(id);
}

function getEmailSubject(email: RawEmail): string {
  return (email.subject as string) || (email.Subject as string) || "(no subject)";
}

function getEmailFrom(email: RawEmail): string {
  const from = email.from || email.From;
  if (typeof from === "string") return from;
  if (from && typeof from === "object") {
    const f = from as Record<string, unknown>;
    return (f.emailAddress as Record<string, string>)?.name || (f.emailAddress as Record<string, string>)?.address || String(from);
  }
  return "Unknown";
}

function getEmailDate(email: RawEmail): string {
  const value =
    (email.receivedAt as string) ||
    (email.receivedDateTime as string) ||
    (email.ReceivedDateTime as string) ||
    (email.ReceivedAt as string) ||
    (email.sentAt as string) ||
    (email.sentOn as string) ||
    (email.createdAt as string) ||
    (email.CreatedDate as string) ||
    (email.date as string);
  return value || new Date().toISOString();
}

function getEmailPreview(email: RawEmail): string {
  const preview = email.bodyPreview || email.BodyPreview;
  if (typeof preview === "string") return preview.slice(0, 220);
  const text = email.textBody || email.TextBody;
  if (typeof text === "string") return text.slice(0, 220);
  return "";
}

function toEmailPayload(email: RawEmail, userEmail?: string): EmailPayload {
  const from = getEmailFrom(email);
  const direction: 'sent' | 'received' = userEmail
    ? from.toLowerCase().includes(userEmail.toLowerCase()) ? 'sent' : 'received'
    : 'received';
  return {
    id: getEmailId(email),
    subject: getEmailSubject(email),
    from,
    receivedAt: getEmailDate(email),
    bodyPreview: getEmailPreview(email),
    hasAttachments: !!(email.hasAttachments || email.HasAttachments),
    replyCount: Array.isArray(email.replies) ? email.replies.length : 0,
    direction,
    raw: email,
  };
}

// ─── Meeting helpers ──────────────────────────────────────────────────────────

function toMeetingPayload(meeting: RawMeeting): MeetingPayload {
  return {
    id: meeting.id || meeting.eventid,
    subject: meeting.subject || "(untitled meeting)",
    start: meeting.start,
    end: meeting.end,
    location: meeting.location,
    isOnline: !!meeting.onlinemeetinglink,
    attendeeCount: Array.isArray(meeting.eventAttendees) ? meeting.eventAttendees.length : 0,
    raw: meeting,
  };
}

// ─── Merge + sort helpers ─────────────────────────────────────────────────────

function splitByTime(items: TimelineActivityItem[]): { pastItems: TimelineActivityItem[]; upcomingItems: TimelineActivityItem[] } {
  const now = Date.now();
  const pastItems = items
    .filter((i) => new Date(i.timestamp).getTime() < now)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  const upcomingItems = items
    .filter((i) => new Date(i.timestamp).getTime() >= now)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  return { pastItems, upcomingItems };
}

// ─── Cache response types ─────────────────────────────────────────────────────

interface EmailsCacheData {
  emails: RawEmail[];
  hasMore: boolean;
}

interface MeetingsCacheData {
  meetings: RawMeeting[];
  hasMore: boolean;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useContactTimelineData(
  contactId: string,
  contactEmail?: string
): ContactTimelineState {
  const [interactionItems, setInteractionItems] = useState<TimelineActivityItem[]>([]);
  const [interactionError, setInteractionError] = useState<string | null>(null);
  const [interactionLoading, setInteractionLoading] = useState(true);
  const [emailPage, setEmailPage] = useState(1);
  const [accumulatedEmails, setAccumulatedEmails] = useState<RawEmail[]>([]);
  const reloadTokenRef = useRef(0);
  const [reloadToken, setReloadToken] = useState(0);
  const mountedRef = useRef(true);

  // ── Emails via useContactCardData ──
  const { data: emailsData, isLoading: emailsLoading, error: emailsError } = useContactCardData<EmailsCacheData>({
    contactId: contactEmail || contactId,
    cardType: "emails",
    enabled: !!contactEmail,
    fetchFn: async (signal) => {
      const res = await fetch(
        `${API_BASE_URL}/F9F0A1B2?contactEmail=${encodeURIComponent(contactEmail!)}&page=${emailPage}&pageSize=20`,
        { headers: { authToken: localStorage.getItem("authToken") || "" }, signal }
      );
      if (!res.ok) throw new Error(`Emails API error: ${res.status}`);
      const json = await res.json();
      const emails: RawEmail[] = json.emails || json.data || json.items || [];
      return { emails, hasMore: !!json.hasMore };
    },
  });

  // Accumulate emails across pages
  useEffect(() => {
    if (!emailsData?.emails) return;
    if (emailPage === 1) {
      setAccumulatedEmails(emailsData.emails);
    } else {
      setAccumulatedEmails((prev) => [...prev, ...emailsData.emails]);
    }
  }, [emailsData, emailPage]);

  // ── Meetings via useContactCardData ──
  const { data: meetingsData, isLoading: meetingsLoading, error: meetingsError } = useContactCardData<MeetingsCacheData>({
    contactId: contactEmail || contactId,
    cardType: "pastMeetings",
    enabled: !!contactEmail,
    fetchFn: async (signal) => {
      const res = await fetch(
        `${API_BASE_URL}/ADF2E767?emailId=${encodeURIComponent(contactEmail!)}&page=1&pageSize=10`,
        { headers: { authToken: localStorage.getItem("authToken") || "" }, signal }
      );
      if (!res.ok) throw new Error(`Meetings API error: ${res.status}`);
      const json = await res.json();
      const meetings: RawMeeting[] = json.events || json.data || [];
      return { meetings, hasMore: !!json.hasMore };
    },
  });

  // ── Interaction history (direct fetch, no IndexedDB cache needed) ──
  useEffect(() => {
    if (!contactId) return;

    mountedRef.current = true;
    setInteractionLoading(true);
    setInteractionError(null);

    const controller = new AbortController();
    const authToken = localStorage.getItem("authToken") || "";

    Promise.all([
      fetch(`${API_BASE_URL}/1F26265E/${encodeURIComponent(contactId)}`, {
        headers: { accept: "application/json", authToken },
        signal: controller.signal,
      }).then((r) => (r.ok || r.status === 204 || r.status === 404 ? r.json().catch(() => []) : Promise.reject(new Error(`${r.status}`)))),
      fetch(`${API_BASE_URL}/B9C4E2A7?contactId=${encodeURIComponent(contactId)}`, {
        headers: { "Content-Type": "application/json", authToken },
        signal: controller.signal,
      }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`)))).catch(() => []),
    ])
      .then(([historyRaw, timelineRaw]) => {
        if (!mountedRef.current) return;

        const historyEntries = normalizeInteractionHistory(historyRaw);
        const timelineEntries = normalizeTimelineEntries(timelineRaw);

        const items: TimelineActivityItem[] = [];

        historyEntries.forEach((entry, idx) => {
          const ts = entry.timestamp;
          items.push({
            id: `interaction-history-${entry.type}-${ts}-${idx}`,
            type: "interaction",
            timestamp: ts,
            isPast: new Date(ts).getTime() < Date.now(),
            payload: {
              source: "1F26265E",
              interactionType: entry.type,
              raw: entry.raw,
            } as InteractionPayload,
          });
        });

        timelineEntries.forEach((entry, idx) => {
          const ts = entry.timestamp || new Date().toISOString();
          items.push({
            id: `timeline-${entry.id || idx}-${ts}`,
            type: "interaction",
            timestamp: ts,
            isPast: new Date(ts).getTime() < Date.now(),
            payload: {
              source: "B9C4E2A7",
              interactionType: entry.activityType || "unknown",
              activityText: entry.activityText,
              activityType: entry.activityType,
              sourceLabel: entry.source,
              raw: entry as unknown as Record<string, unknown>,
            } as InteractionPayload,
          });
        });

        setInteractionItems(items);
        setInteractionLoading(false);
      })
      .catch((err) => {
        if (!mountedRef.current || controller.signal.aborted) return;
        setInteractionError(err instanceof Error ? err.message : "Failed to load interaction history");
        setInteractionLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [contactId, reloadToken]);

  // ── WebSocket refresh ──
  const handleContactUpdated = useCallback(
    (updatedContact: Contact) => {
      if (String(updatedContact.id) !== String(contactId)) return;
      reloadTokenRef.current += 1;
      setReloadToken(reloadTokenRef.current);
    },
    [contactId]
  );

  useWebSocket({ onContactUpdated: handleContactUpdated });

  // ── Build merged feed ──
  const emailItems: TimelineActivityItem[] = accumulatedEmails.map((email) => {
    const ts = getEmailDate(email);
    return {
      id: `email-card-${getEmailId(email)}-${ts}`,
      type: "email-card" as const,
      timestamp: ts,
      isPast: new Date(ts).getTime() < Date.now(),
      payload: toEmailPayload(email, contactEmail),
    };
  });

  const meetingItems: TimelineActivityItem[] = (meetingsData?.meetings || []).map((meeting) => {
    const ts = meeting.start;
    return {
      id: `meeting-card-${meeting.id || meeting.eventid}-${ts}`,
      type: "meeting-card" as const,
      timestamp: ts,
      isPast: new Date(ts).getTime() < Date.now(),
      payload: toMeetingPayload(meeting),
    };
  });

  // TODO: Wire upcoming meetings API here when available.
  // Add fetched upcoming meetings as TimelineActivityItem[] with type: 'upcoming-meeting'
  // and merge into upcomingItems before returning.
  const upcomingMeetings: TimelineActivityItem[] = []; // placeholder — remove when API ready

  const allItems = [...interactionItems, ...emailItems, ...meetingItems, ...upcomingMeetings];
  const { pastItems, upcomingItems } = splitByTime(allItems);

  const isLoading =
    (interactionLoading && interactionItems.length === 0) ||
    (emailsLoading && accumulatedEmails.length === 0 && !!contactEmail) ||
    (meetingsLoading && !meetingsData && !!contactEmail);

  const loadMoreEmails = useCallback(() => {
    if (emailsData?.hasMore) {
      setEmailPage((p) => p + 1);
    }
  }, [emailsData?.hasMore]);

  const refresh = useCallback(() => {
    reloadTokenRef.current += 1;
    setReloadToken(reloadTokenRef.current);
    setEmailPage(1);
    setAccumulatedEmails([]);
  }, []);

  return {
    pastItems,
    upcomingItems,
    isLoading,
    pendingLoaders: {
      interactions: interactionLoading,
      emails: emailsLoading && !!contactEmail,
      meetings: meetingsLoading && !!contactEmail,
    },
    errors: {
      interaction: interactionError,
      emails: emailsError,
      meetings: meetingsError,
    },
    hasMoreEmails: emailsData?.hasMore ?? false,
    loadMoreEmails,
    refresh,
  };
}
