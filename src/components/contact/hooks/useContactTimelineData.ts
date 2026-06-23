import { useState, useEffect, useRef, useCallback } from "react";
import { API_BASE_URL } from "@/lib/utils";
import { Contact } from "@/types";
import type { ContactActivity } from "@/api/activityApi";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useContactCardData } from "./useContactCardData";
import {
  buildContactEmailsParam,
  buildEmailSetCacheKey,
  fetchPastMeetingsAcrossEmails,
} from "../utils/contactEmailUtils";
import type {
  TimelineActivityItem,
  ContactTimelineState,
  InteractionPayload,
  EmailPayload,
  MeetingPayload,
  RawEmail,
  RawMeeting,
} from "../timeline/types";

// ─── Normalization helpers ────────────────────────────────────────────────────

const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

function normalizeProviderId(id: unknown): string | undefined {
  if (typeof id !== "string") return undefined;
  const trimmed = id.trim();
  if (!trimmed || trimmed === EMPTY_GUID) return undefined;
  return trimmed;
}

interface TimelineEntry {
  id: string;
  activityType: string;
  activityText: string;
  timestamp: string;
  source: string;
  providerId?: string | null;
  [key: string]: unknown;
}

function normalizeTimelineEntries(raw: unknown): TimelineEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((e) => e && typeof e === "object") as TimelineEntry[];
}

// When the API returns a CRM "Meeting" and a calendar "Event" at the same
// timestamp they represent the same calendar event. Keep only the Event entry
// because it carries the actual meeting name; drop the plain "Meeting logged".
function deduplicateMeetingEventPairs(entries: TimelineEntry[]): TimelineEntry[] {
  // Collect timestamps that have an Event entry
  const eventTimestamps = new Set<string>();
  for (const e of entries) {
    if (e.activityType === "Meeting" && e.source === "Event" && e.timestamp) {
      eventTimestamps.add(e.timestamp);
    }
  }
  if (eventTimestamps.size === 0) return entries;
  // Drop CRM Meeting entries whose timestamp is covered by an Event entry
  return entries.filter(
    (e) =>
      !(e.activityType === "Meeting" && e.source === "CRM" && eventTimestamps.has(e.timestamp))
  );
}

// SAL-600: detect rep-logged (mutable) activities and surface their activityId + a
// pre-fill record. Read several candidate raw keys (exact field confirmed at runtime — R1).
// B9C4E2A7 marks rep-logged rows with source "User" (synced/CRM rows use a
// provider name or carry a providerId). Confirmed at runtime — SAL-600 R1.
const MANUAL_SOURCE_RE = /manual|local|saleslife|user/i;

function pickString(...vals: unknown[]): string | undefined {
  for (const v of vals) {
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return undefined;
}

function deriveMutability(
  entry: TimelineEntry,
  timestamp: string
): { activityId?: string; isManual: boolean; activity?: ContactActivity } {
  const activityId = pickString(
    entry.activityId,
    entry.activity_id,
    entry.contactActivityId,
    entry.id
  );
  const sourceStr = pickString(entry.source, entry.sourceLabel, entry.origin) || "";
  const isManual =
    entry.isManual === true ||
    entry.manual === true ||
    MANUAL_SOURCE_RE.test(sourceStr);

  if (!isManual || !activityId) return { isManual: false };

  const metadata: Record<string, unknown> =
    entry.metadata && typeof entry.metadata === "object"
      ? { ...(entry.metadata as Record<string, unknown>) }
      : {};
  // Lift task-specific top-level fields into metadata so TimelineInteractionItem
  // can render the due date and completion state without a separate API fetch.
  const activityTypeStr = (pickString(entry.activityType) || "").toUpperCase();
  if (activityTypeStr === "TASK") {
    if (!metadata.dueDate) {
      const due = entry.dueDate ?? entry.due_date ?? entry.duedate;
      if (due) metadata.dueDate = due;
    }
    if (metadata.isCompleted === undefined) {
      const completed = entry.isCompleted ?? entry.is_completed ?? entry.completed;
      if (completed !== undefined) metadata.isCompleted = completed;
    }
  }
  // Lift meeting-specific top-level fields into metadata for the detail modal.
  if (activityTypeStr === "MEETING") {
    if (!metadata.meetingOutcome) {
      const mo = entry.meetingOutcome ?? entry.meeting_outcome ?? entry.outcome;
      if (mo) metadata.meetingOutcome = mo;
    }
    if (!metadata.meetingDurationSeconds) {
      const ds = entry.meetingDurationSeconds ?? entry.meeting_duration_seconds ?? entry.durationSeconds ?? entry.duration;
      const dm = entry.meetingDurationMinutes ?? entry.meeting_duration_minutes ?? entry.durationMinutes;
      if (ds) metadata.meetingDurationSeconds = ds;
      else if (dm) metadata.meetingDurationSeconds = Number(dm) * 60;
    }
    if (!metadata.meetingStartTime) {
      const st = entry.meetingStartTime ?? entry.meeting_start_time ?? entry.startTime ?? entry.start_time;
      if (st) metadata.meetingStartTime = st;
    }
    if (!metadata.attendees) {
      const att = entry.attendees ?? entry.Attendees;
      if (att) metadata.attendees = att;
    }
  }
  // Lift call-specific fields.
  if (activityTypeStr === "CALL") {
    if (!metadata.callOutcome) {
      const co = entry.callOutcome ?? entry.call_outcome ?? entry.outcome;
      if (co) metadata.callOutcome = co;
    }
    if (!metadata.callDirection) {
      const cd = entry.callDirection ?? entry.call_direction ?? entry.direction;
      if (cd) metadata.callDirection = cd;
    }
    if (!metadata.callDurationSeconds) {
      const ds = entry.callDurationSeconds ?? entry.call_duration_seconds ?? entry.durationSeconds ?? entry.duration;
      if (ds) metadata.callDurationSeconds = ds;
    }
  }
  // Lift email direction.
  if (activityTypeStr === "EMAIL") {
    if (!metadata.emailDirection) {
      const ed = entry.emailDirection ?? entry.email_direction ?? entry.direction;
      if (ed) metadata.emailDirection = ed;
    }
    if (!metadata.occurredAt) {
      const oa = entry.occurredAt ?? entry.occurred_at;
      if (oa) metadata.occurredAt = oa;
    }
  }
  const activity: ContactActivity = {
    activityId,
    activityType: (activityTypeStr || "NOTE") as ContactActivity["activityType"],
    occurredAt: timestamp,
    note: pickString(entry.note, entry.activityText) || "",
    // Keep activityText so formsFromActivity can recover the body via extractBody
    // (e.g. "Task: test" → "test") if a later merge leaves note empty.
    activityText: pickString(entry.activityText),
    subject: pickString(entry.subject, entry.Subject),
    metadata,
    source: sourceStr || undefined,
  };
  return { activityId, isManual: true, activity };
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

function getEmailProviderId(email: RawEmail): string | undefined {
  return normalizeProviderId(
    email.providerId ||
      email.providerid ||
      email.ProviderId ||
      email.provider?.id,
  );
}

function getEmailDirection(email: RawEmail, from: string, userEmail?: string): 'sent' | 'received' {
  const raw = (email.direction || email.Direction || "").toString().toLowerCase().trim();
  if (raw === "sent" || raw === "outbound") return "sent";
  if (raw === "received" || raw === "inbound") return "received";
  if (userEmail && from.toLowerCase().includes(userEmail.toLowerCase())) return "sent";
  return "received";
}

function toEmailPayload(email: RawEmail, userEmail?: string): EmailPayload {
  const from = getEmailFrom(email);
  const direction = getEmailDirection(email, from, userEmail);
  return {
    id: getEmailId(email),
    subject: getEmailSubject(email),
    from,
    receivedAt: getEmailDate(email),
    bodyPreview: getEmailPreview(email),
    hasAttachments: !!(email.hasAttachments || email.HasAttachments),
    replyCount: Array.isArray(email.replies) ? email.replies.length : 0,
    direction,
    providerId: getEmailProviderId(email),
    raw: email,
  };
}

// ─── Meeting helpers ──────────────────────────────────────────────────────────

function toMeetingPayload(meeting: RawMeeting, fallbackProviderId?: string): MeetingPayload {
  const providerId =
    normalizeProviderId(meeting.providerid) ?? normalizeProviderId(fallbackProviderId);
  return {
    id: meeting.id || meeting.eventid,
    subject: meeting.subject || "(untitled meeting)",
    start: meeting.start,
    end: meeting.end,
    location: meeting.location,
    isOnline: !!meeting.onlinemeetinglink,
    attendeeCount: Array.isArray(meeting.eventAttendees) ? meeting.eventAttendees.length : 0,
    providerId,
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
  crmProviderId?: string;
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useContactTimelineData(
  contactId: string,
  contactEmail?: string,
  contactEmails?: string[]
): ContactTimelineState {
  const [interactionItems, setInteractionItems] = useState<TimelineActivityItem[]>([]);
  const [interactionError, setInteractionError] = useState<string | null>(null);
  const [interactionLoading, setInteractionLoading] = useState(true);
  const [emailPage, setEmailPage] = useState(1);
  const [accumulatedEmails, setAccumulatedEmails] = useState<RawEmail[]>([]);
  const reloadTokenRef = useRef(0);
  const [reloadToken, setReloadToken] = useState(0);
  const mountedRef = useRef(true);
  // Tracks the contactId for which we last successfully loaded interactions.
  // Used to distinguish initial/contact-switch loads (show skeleton) from
  // soft refreshes after adding activities (silent background refetch).
  const interactionDataContactIdRef = useRef<string | null>(null);

  // Full set of the contact's email addresses (primary first), used to query all
  // of them rather than just the primary. Falls back to the single primary email.
  const allEmails = (contactEmails && contactEmails.length ? contactEmails : (contactEmail ? [contactEmail] : []));
  const emailSetKey = contactEmail ? buildEmailSetCacheKey(contactEmail, allEmails) : "";

  // ── Emails via useContactCardData ──
  const { data: emailsData, isLoading: emailsLoading, error: emailsError } = useContactCardData<EmailsCacheData>({
    contactId: emailSetKey || contactId,
    cardType: "emails",
    enabled: !!contactEmail,
    fetchFn: async (signal) => {
      const emailsParam = buildContactEmailsParam(contactEmail!, allEmails);
      const res = await fetch(
        `${API_BASE_URL}/F9F0A1B2?contactEmail=${encodeURIComponent(contactEmail!)}${emailsParam}&page=${emailPage}&pageSize=20`,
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
  // The meetings API (ADF2E767) only filters by a single emailId, so we fetch it
  // once per address and merge + dedupe client-side to cover all of the contact's
  // email addresses.
  const { data: meetingsData, isLoading: meetingsLoading, error: meetingsError } = useContactCardData<MeetingsCacheData>({
    contactId: emailSetKey || contactId,
    cardType: "pastMeetings",
    enabled: !!contactEmail,
    fetchFn: async (signal) => {
      const merged = await fetchPastMeetingsAcrossEmails({
        emails: allEmails,
        pageSize: 10,
        signal,
      });
      return {
        meetings: merged.events as unknown as RawMeeting[],
        hasMore: merged.hasMore,
        crmProviderId: merged.crmProviderId,
      };
    },
  });

  // ── Interaction history (direct fetch, no IndexedDB cache needed) ──
  useEffect(() => {
    if (!contactId) return;

    mountedRef.current = true;
    // Only show the loading skeleton when switching to a different contact.
    // Soft refreshes (after add/edit) fetch silently in the background so the
    // existing timeline items stay visible while the API call is in-flight.
    if (interactionDataContactIdRef.current !== contactId) {
      setInteractionLoading(true);
    }
    setInteractionError(null);

    const controller = new AbortController();
    const authToken = localStorage.getItem("authToken") || "";

    fetch(`${API_BASE_URL}/B9C4E2A7?contactId=${encodeURIComponent(contactId)}`, {
      headers: { "Content-Type": "application/json", authToken },
      signal: controller.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${r.status}`))))
      .then((timelineRaw) => {
        if (!mountedRef.current) return;

        // Handle both legacy flat-array and new { linkedinUrl, activities } shapes
        const apiLinkedinUrl =
          timelineRaw && typeof timelineRaw === "object" && !Array.isArray(timelineRaw) &&
          typeof timelineRaw.linkedinUrl === "string"
            ? timelineRaw.linkedinUrl.trim()
            : "";
        const rawEntries = Array.isArray(timelineRaw)
          ? timelineRaw
          : (timelineRaw?.activities ?? []);

        const timelineEntries = deduplicateMeetingEventPairs(normalizeTimelineEntries(rawEntries));

        const items: TimelineActivityItem[] = [];

        timelineEntries.forEach((entry, idx) => {
          const ts = entry.timestamp || new Date().toISOString();
          const { activityId, isManual, activity } = deriveMutability(entry, ts);

          const entryRaw = entry as unknown as Record<string, unknown>;
          const isDm = ["dm", "directmessage", "message"].includes(
            (entry.activityType || "").toLowerCase().replace(/\s+/g, "")
          );
          const rawWithLinkedin =
            apiLinkedinUrl && isDm && !entryRaw.linkedinUrl
              ? { ...entryRaw, linkedinUrl: apiLinkedinUrl }
              : entryRaw;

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
              providerId: normalizeProviderId(entry.providerId),
              activityId,
              isManual,
              activity,
              raw: rawWithLinkedin,
            } as InteractionPayload,
          });
        });

        interactionDataContactIdRef.current = contactId;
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
      payload: toMeetingPayload(meeting, meetingsData?.crmProviderId),
    };
  });

  // For CRM-sourced interactions without a per-entry providerId, fall back to
  // the workspace's CRM provider id surfaced by the meetings endpoint.
  const crmFallbackProviderId = normalizeProviderId(meetingsData?.crmProviderId);
  const interactionItemsWithProvider: TimelineActivityItem[] = crmFallbackProviderId
    ? interactionItems.map((item) => {
        if (item.type !== "interaction") return item;
        const payload = item.payload as InteractionPayload;
        if (payload.providerId || payload.sourceLabel !== "CRM") return item;
        return { ...item, payload: { ...payload, providerId: crmFallbackProviderId } };
      })
    : interactionItems;

  // TODO: Wire upcoming meetings API here when available.
  // Add fetched upcoming meetings as TimelineActivityItem[] with type: 'upcoming-meeting'
  // and merge into upcomingItems before returning.
  const upcomingMeetings: TimelineActivityItem[] = []; // placeholder — remove when API ready

  const allItems = [...interactionItemsWithProvider, ...emailItems, ...meetingItems, ...upcomingMeetings];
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
