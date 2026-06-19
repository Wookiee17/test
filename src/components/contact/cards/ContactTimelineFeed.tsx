import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Activity, Loader2, RefreshCw, ChevronDown, X, ExternalLink, Calendar, Users, MapPin, Video, Paperclip, Mail } from "lucide-react";
import { format } from "date-fns";
import LogActivityDialog from "./LogActivityDialog";
import DeleteActivityDialog, { type DeletableActivity } from "./DeleteActivityDialog";
import { activityApi, type ContactActivity } from "@/api/activityApi";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { useContactTimelineData } from "../hooks/useContactTimelineData";
import { useEmailDetail, getEmailActivityUuid, extractEmailBody } from "../hooks/useEmailDetail";
import { sanitizeEmailHtml, looksLikeHtml } from "@/utils/sanitizeHtml";
import { getInitials, getAvatarColor } from "@/components/deal/utils/contactCardUtils";
import TimelineSkeletonRows from "../timeline/TimelineSkeletonRows";
import TimelineInteractionItem, { getInteractionDetails, getSubject, isSubjectType, formatRelativeTime } from "../timeline/TimelineInteractionItem";
import TimelineEmailCard from "../timeline/TimelineEmailCard";
import TimelineMeetingCard from "../timeline/TimelineMeetingCard";
import type {
  TimelineActivityItem,
  InteractionPayload,
  EmailPayload,
  MeetingPayload,
  RawEmail,
  RawMeeting,
} from "../timeline/types";

interface ContactTimelineFeedProps {
  contactId: string;
  contactName?: string;
  contactAvatarUrl?: string;
  contactEmail?: string;
  contactEmails?: string[];
  outreachCooldown?: string;
  onMeetingClick?: (meeting: { id: string; subject?: string; start?: string; end?: string; location?: string }) => void;
}

// ─── Filter config ────────────────────────────────────────────────────────────

const FILTER_OPTIONS = [
  { id: "all", label: "All types" },
  { id: "emails", label: "Emails" },
  { id: "meetings", label: "Meetings" },
  { id: "calls", label: "Calls" },
  { id: "dms", label: "DMs" },
  { id: "tasks", label: "Tasks" },
  { id: "notes", label: "Notes" },
] as const;

function matchesFilter(item: TimelineActivityItem, filter: string): boolean {
  if (filter === "all") return true;
  const itype = item.type === "interaction"
    ? ((item.payload as InteractionPayload).interactionType || "").toLowerCase().replace(/\s+/g, "")
    : "";
  switch (filter) {
    case "emails":   return item.type === "email-card" || itype === "email";
    case "meetings": return item.type === "meeting-card" || item.type === "upcoming-meeting" || itype === "meeting";
    case "calls":    return itype === "call";
    case "dms":      return itype === "dm" || itype === "directmessage" || itype === "message";
    case "tasks":    return itype === "task";
    case "notes":    return itype === "note" || itype === "voicenote" || itype === "videonote" || itype === "voice" || itype === "video";
    default:         return true;
  }
}

// ─── Email helpers ────────────────────────────────────────────────────────────

function getEmailBody(email: RawEmail): string {
  const raw = email.body || email.Body || email.htmlBody || email.HtmlBody || email.textBody || email.TextBody || email.content || email.Content;
  if (typeof raw === "string") return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (raw && typeof raw === "object") {
    const content = (raw as Record<string, unknown>).content || (raw as Record<string, unknown>).Content;
    if (typeof content === "string") return content.replace(/<[^>]+>/g, " ").trim();
  }
  return (email.bodyPreview as string) || (email.BodyPreview as string) || "";
}

function getEmailSubject(email: RawEmail): string {
  return (email.subject as string) || (email.Subject as string) || "(no subject)";
}

function getEmailFrom(email: RawEmail): string {
  const from = email.from || email.From;
  if (typeof from === "string") return from;
  if (from && typeof from === "object") {
    const f = from as Record<string, unknown>;
    const ea = f.emailAddress as Record<string, string> | undefined;
    return ea?.name || ea?.address || String(from);
  }
  return "Unknown";
}

function getEmailTo(email: RawEmail): string {
  const to = email.to || email.To;
  if (typeof to === "string") return to;
  if (Array.isArray(to)) return to.map((t) => (typeof t === "string" ? t : (t as Record<string, string>)?.address || "")).filter(Boolean).join(", ");
  if (to && typeof to === "object") {
    const ea = (to as Record<string, unknown>).emailAddress as Record<string, string> | undefined;
    return ea?.address || ea?.name || String(to);
  }
  return "";
}

function getEmailCc(email: RawEmail): string {
  const cc = (email as Record<string, unknown>).cc ?? (email as Record<string, unknown>).Cc ?? (email as Record<string, unknown>).CC;
  if (typeof cc === "string") return cc.trim();
  if (Array.isArray(cc)) return cc.map((t) => (typeof t === "string" ? t : (t as Record<string, string>)?.address || "")).filter(Boolean).join(", ");
  return "";
}

function getEmailDateStr(email: RawEmail): string {
  const v = (email.receivedDateTime as string) || (email.receivedAt as string) || (email.ReceivedDateTime as string) || (email.date as string) || "";
  if (!v) return "";
  try { const d = new Date(v); return isNaN(d.getTime()) ? "" : format(d, "MMM d, yyyy · h:mm a"); } catch { return ""; }
}

// ─── Current user helper ─────────────────────────────────────────────────────

function getCurrentUser(): { name: string; initials: string; avatarUrl: string | null } {
  const name = localStorage.getItem("userName") || localStorage.getItem("email") || "Me";
  const parts = name.split(/[\s@.]+/).filter(Boolean);
  const initials = parts.slice(0, 2).map((w) => (w[0] || "").toUpperCase()).join("") || "U";
  return { name, initials, avatarUrl: null };
}

const GENERIC_USER_LABELS = new Set(["user", "me", "you"]);
function isCurrentUserLabel(s: string): boolean {
  return GENERIC_USER_LABELS.has((s || "").trim().toLowerCase());
}

// ─── Interaction modal metadata builder ──────────────────────────────────────

interface MetaRow { label: string; value: string; isUser?: boolean; isContact?: boolean }
interface InteractionDetails { rows: MetaRow[]; attendees: string[] }

// Safe string extractor — API may return enum objects like { value: "COMPLETED" }
// instead of plain strings; cast-only (as string) crashes the render silently.
function strVal(v: unknown): string {
  if (typeof v === "string") return v.trim();
  if (typeof v === "number") return String(v);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    const inner = o.value ?? o.label ?? o.name ?? o.text;
    if (inner !== undefined) return strVal(inner);
  }
  return "";
}

function numVal(v: unknown): number {
  if (typeof v === "number") return v;
  if (typeof v === "string") { const n = parseFloat(v); return isNaN(n) ? 0 : n; }
  return 0;
}

// Merge two records preferring TRUTHY values from either source.
// The lightweight timeline payload (B9C4E2A7) carries rich lifted metadata, while the
// detail endpoint (C3D4E5F6) may return some of those fields empty — a plain spread
// would let the empty detail values clobber good list values. This keeps whichever is set.
function mergePreferTruthy(base: Record<string, unknown> = {}, over: Record<string, unknown> = {}): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(over)) {
    const isEmpty = v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);
    if (!isEmpty || !(k in out) || out[k] === undefined || out[k] === null || out[k] === "") {
      out[k] = v;
    }
  }
  return out;
}

function fmtOutcome(v: string): string {
  if (!v) return v;
  return v.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
}

function buildInteractionRows(payload: InteractionPayload, contactName?: string, fullActivity?: ContactActivity | null, contactEmail?: string): InteractionDetails {
  const raw = (payload.raw || {}) as Record<string, unknown>;
  const attendeesOut: string[] = [];
  // Merge list payload + detail response, keeping truthy values from EITHER (detail's
  // empty fields must not erase the rich data the list endpoint already provided).
  const meta = mergePreferTruthy(
    (payload.activity?.metadata || {}) as Record<string, unknown>,
    (fullActivity?.metadata || {}) as Record<string, unknown>,
  );
  const act = mergePreferTruthy(
    (payload.activity || {}) as Record<string, unknown>,
    (fullActivity || {}) as Record<string, unknown>,
  );
  const type = (payload.interactionType || "").toLowerCase().replace(/\s+/g, "");
  const rows: MetaRow[] = [];

  const userRow = (label: string, val: string): MetaRow =>
    isCurrentUserLabel(val) ? { label, value: getCurrentUser().name, isUser: true } : { label, value: val };

  const formatWhen = (iso: unknown): string | null => {
    if (typeof iso !== "string" || !iso) return null;
    try { const d = new Date(iso); return isNaN(d.getTime()) ? null : format(d, "MMM d, yyyy · h:mm a"); } catch { return null; }
  };

  const parseAttendees = (v: unknown): string[] => {
    if (Array.isArray(v)) {
      return (v as unknown[]).map((a) => {
        if (typeof a === "string") return a.trim();
        if (a && typeof a === "object") {
          const o = a as Record<string, unknown>;
          return strVal(o.name) || strVal(o.email) || strVal(o.emailAddress) || strVal(o.address) ||
                 strVal(o.contactEmail) || strVal(o.mail) || strVal(o.displayName) || "";
        }
        return "";
      }).filter(Boolean);
    }
    const s = strVal(v);
    return s ? s.split(/[,;]/).map((x) => x.trim()).filter(Boolean) : [];
  };

  if (type === "call") {
    const dir = strVal(act?.callDirection) || strVal(meta.callDirection) || strVal(act?.direction) || strVal(meta.direction) || strVal(raw.direction) || strVal(raw.callDirection) || strVal(raw.call_direction);
    const isOut = /out/i.test(dir);
    const isIn = /in/i.test(dir) && !isOut;

    // Use explicit from/to objects when the API returns them
    const metaFrom = meta.from && typeof meta.from === 'object' ? meta.from as Record<string, unknown> : null;
    const metaTo   = meta.to   && typeof meta.to   === 'object' ? meta.to   as Record<string, unknown> : null;
    const fromDisplay = metaFrom ? (strVal(metaFrom.name) || strVal(metaFrom.email)) : '';
    const toDisplay   = metaTo   ? (strVal(metaTo.name)   || strVal(metaTo.email))   : '';
    const currentUserEmail = (localStorage.getItem('email') || '').toLowerCase();
    const fromIsUser = metaFrom ? strVal(metaFrom.email).toLowerCase() === currentUserEmail : false;
    const toIsUser   = metaTo   ? strVal(metaTo.email).toLowerCase()   === currentUserEmail : false;

    if (fromDisplay || toDisplay) {
      if (fromDisplay) rows.push(fromIsUser
        ? { label: "From", value: getCurrentUser().name, isUser: true }
        : { label: "From", value: fromDisplay, isContact: true });
      if (toDisplay) rows.push(toIsUser
        ? { label: "To", value: getCurrentUser().name, isUser: true }
        : { label: "To", value: toDisplay, isContact: true });
    } else {
      if (isIn) {
        if (contactName || contactEmail) rows.push({ label: "From", value: contactName || contactEmail!, isContact: true });
        rows.push({ label: "To", value: getCurrentUser().name, isUser: true });
      } else {
        rows.push({ label: "From", value: getCurrentUser().name, isUser: true });
        if (contactName || contactEmail) rows.push({ label: "To", value: contactName || contactEmail!, isContact: true });
      }
    }
    if (dir) rows.push({ label: "Status", value: isIn ? "Inbound" : "Outbound" });

    const callDurSec = numVal(act?.callDurationSeconds) || numVal(meta.callDurationSeconds) || numVal(act?.duration) || numVal(meta.duration) || numVal(raw.callDurationSeconds) || numVal(raw.duration);
    const callDurMin = numVal(act?.callDurationMinutes) || numVal(meta.callDurationMinutes) || (callDurSec > 0 ? Math.round(callDurSec / 60) : 0);
    if (callDurMin > 0) rows.push({ label: "Duration", value: `${callDurMin} min` });

    const callOutcome = strVal(act?.callOutcome) || strVal(meta.callOutcome) || strVal(act?.outcome) || strVal(meta.outcome) || strVal(raw.callOutcome) || strVal(raw.outcome);
    if (callOutcome) rows.push({ label: "Outcome", value: fmtOutcome(callOutcome) });

  } else if (type === "dm" || type === "directmessage" || type === "message") {
    const dir = strVal(meta.dmDirection) || strVal(raw.direction);
    const isIn = /in|received/i.test(dir);
    if (isIn) {
      if (contactName || contactEmail) rows.push({ label: "From", value: contactName || contactEmail!, isContact: true });
      rows.push({ label: "To", value: getCurrentUser().name, isUser: true });
    } else {
      rows.push({ label: "From", value: getCurrentUser().name, isUser: true });
      if (contactName || contactEmail) rows.push({ label: "To", value: contactName || contactEmail!, isContact: true });
    }
    const channel = !isCurrentUserLabel(payload.sourceLabel || "") ? payload.sourceLabel || strVal(raw.channel) : "";
    if (channel) rows.push({ label: "Channel", value: channel });

  } else if (type === "email") {
    const dir = strVal(act?.emailDirection) || strVal(meta.emailDirection) || strVal(raw.emailDirection) || strVal(raw.direction);
    const isReceived = /received|in/i.test(dir);
    // Default to "Sent" when direction is absent — matches the default From/To ordering below
    rows.push({ label: "Direction", value: isReceived ? "Received" : "Sent" });
    if (isReceived) {
      if (contactName || contactEmail) rows.push({ label: "From", value: contactName || contactEmail!, isContact: true });
      rows.push({ label: "To", value: getCurrentUser().name, isUser: true });
    } else {
      rows.push({ label: "From", value: getCurrentUser().name, isUser: true });
      if (contactName || contactEmail) rows.push({ label: "To", value: contactName || contactEmail!, isContact: true });
    }
    const when = formatWhen(strVal(act?.occurredAt) || strVal(meta.occurredAt) || strVal(raw.occurredAt));
    if (when) rows.push({ label: "When", value: when });

    for (const candidate of [
      meta.attendees, act?.attendees,
      (payload.activity?.metadata as Record<string, unknown> | undefined)?.attendees,
      raw.attendees, raw.Attendees,
      meta.recipients, act?.recipients, raw.recipients,
    ]) {
      const parsed = parseAttendees(candidate);
      if (parsed.length > 0) { attendeesOut.push(...parsed); break; }
    }

  } else if (type === "task") {
    const assignee = strVal(meta.assignee) || strVal(raw.assignee) || strVal(raw.assigned_to);
    if (assignee) rows.push(userRow("Assignee", assignee));
    const formatDue = (iso: unknown) => {
      const s = strVal(iso); if (!s) return null;
      const d = new Date(s); if (isNaN(d.getTime())) return null;
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    };
    const dueDate = formatDue(meta.dueDate ?? raw.dueDate ?? raw.due_date);
    if (dueDate) rows.push({ label: "Due", value: dueDate });
    const isCompleted = meta.isCompleted === true || raw.isCompleted === true || raw.is_completed === true;
    rows.push({ label: "Status", value: isCompleted ? "✓ Completed" : "Open" });

  } else if (type === "meeting") {
    const rawMeta = (raw.metadata && typeof raw.metadata === "object") ? raw.metadata as Record<string, unknown> : {};
    rows.push({ label: "From", value: getCurrentUser().name, isUser: true });
    if (contactName || contactEmail) rows.push({ label: "To", value: contactName || contactEmail!, isContact: true });

    const meetDurSec = numVal(meta.meetingDurationSeconds) || numVal(act?.meetingDurationSeconds) || numVal(meta.duration) || numVal(act?.duration) || numVal(raw.meetingDurationSeconds) || numVal(raw.duration);
    let meetDurMin = numVal(meta.meetingDurationMinutes) || numVal(act?.meetingDurationMinutes) || numVal(raw.meetingDurationMinutes) || (meetDurSec > 0 ? Math.round(meetDurSec / 60) : 0);
    if (meetDurMin === 0) {
      const startIso = strVal(meta.meetingStartTime) || strVal(meta.startTime) || strVal(raw.meetingStartTime) || strVal(raw.startTime) || strVal(rawMeta.startTime);
      const endIso = strVal(meta.endTime) || strVal(raw.endTime) || strVal(rawMeta.endTime);
      if (startIso && endIso) {
        const diff = new Date(endIso).getTime() - new Date(startIso).getTime();
        if (!isNaN(diff) && diff > 0) meetDurMin = Math.round(diff / 60000);
      }
    }
    if (meetDurMin > 0) rows.push({ label: "Duration", value: `${meetDurMin} min` });

    const meetOutcome = strVal(meta.meetingOutcome) || strVal(act?.meetingOutcome) || strVal(meta.outcome) || strVal(act?.outcome) || strVal(raw.meetingOutcome) || strVal(raw.outcome) || strVal(rawMeta.outcome);
    if (meetOutcome) rows.push({ label: "Outcome", value: fmtOutcome(meetOutcome) });

    const whenIso = strVal(meta.meetingStartTime) || strVal(meta.startTime) || strVal(rawMeta.startTime);
    const when = whenIso ? formatWhen(whenIso) : null;
    if (when) rows.push({ label: "When", value: when });

    for (const candidate of [
      meta.attendees, act?.attendees,
      (payload.activity?.metadata as Record<string, unknown> | undefined)?.attendees,
      raw.attendees, raw.Attendees,
      rawMeta.attendees,
      meta.recipients, act?.recipients, raw.recipients,
    ]) {
      const parsed = parseAttendees(candidate);
      if (parsed.length > 0) { attendeesOut.push(...parsed); break; }
    }

    if (payload.sourceLabel) rows.push(userRow("Logged by", payload.sourceLabel));

  } else if (type === "note" || type === "voicenote" || type === "videonote") {
    if (payload.sourceLabel) rows.push(userRow("Created by", payload.sourceLabel));
  } else {
    if (payload.sourceLabel) rows.push(userRow("Logged by", payload.sourceLabel));
  }

  // Ensure From/To appear for every activity type
  if (!rows.some((r) => r.label === "From")) {
    rows.unshift({ label: "From", value: getCurrentUser().name, isUser: true });
  }
  if (!rows.some((r) => r.label === "To") && (contactName || contactEmail)) {
    const fromIdx = rows.findIndex((r) => r.label === "From");
    rows.splice(fromIdx + 1, 0, { label: "To", value: contactName || contactEmail!, isContact: true });
  }

  return { rows, attendees: attendeesOut };
}

// Initials from a name or email for attendee avatars
function attendeeInitials(s: string): string {
  return s.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w) => (w[0] || "").toUpperCase()).join("") || "?";
}

// Person avatar — renders the real profile picture when available, falling back to
// the app-standard colored-initials circle (same treatment as AttendeeRow / contact cards).
function PersonAvatar({ name, email, image, size = 24 }: { name?: string; email?: string; image?: string; size?: number }) {
  const [imgError, setImgError] = useState(false);
  const label = name?.trim() || email?.trim() || "?";
  if (image && !imgError) {
    return (
      <img
        src={image}
        alt={label}
        onError={() => setImgError(true)}
        style={{ width: size, height: size, flexShrink: 0, borderRadius: "50%", objectFit: "cover" }}
      />
    );
  }
  return (
    <div
      className={`rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0 ${getAvatarColor(label)}`}
      style={{ width: size, height: size, fontSize: size <= 24 ? 9 : 11 }}
    >
      {getInitials(label)}
    </div>
  );
}

// Module-level activity cache — survives component remounts triggered by WebSocket
// or parent key changes, so modal data never vanishes after it first loads.
const ACTIVITY_CACHE = new Map<string, ContactActivity>();

// ─── Component ────────────────────────────────────────────────────────────────

export default function ContactTimelineFeed({
  contactId,
  contactName,
  contactAvatarUrl,
  contactEmail,
  contactEmails,
  onMeetingClick,
}: ContactTimelineFeedProps) {
  const navigate = useNavigate();
  const { pastItems, upcomingItems, isLoading, pendingLoaders, hasMoreEmails, loadMoreEmails, refresh } =
    useContactTimelineData(contactId, contactEmail, contactEmails);

  const [selectedEmail, setSelectedEmail] = useState<RawEmail | null>(null);
  const [selectedMeetingCard, setSelectedMeetingCard] = useState<MeetingPayload | null>(null);
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ContactActivity | null>(null);
  const [deletingActivity, setDeletingActivity] = useState<DeletableActivity | null>(null);
  const [selectedInteraction, setSelectedInteraction] = useState<{ payload: InteractionPayload; timestamp: string } | null>(null);
  // useRef: cannot be cleared by React re-renders — only by our explicit code.
  // Module-level ACTIVITY_CACHE backs persistence across remounts.
  const modalActivityRef = useRef<ContactActivity | null>(null);
  const [, forceModalRender] = useState(0);

  function setCurrentModalActivity(v: ContactActivity | null) {
    modalActivityRef.current = v;
    forceModalRender((n) => n + 1);
  }
  const currentModalActivity = modalActivityRef.current;
  const [filterType, setFilterType] = useState("all");
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const filterBtnRef = useRef<HTMLDivElement>(null);

  const emailUuid = getEmailActivityUuid(selectedEmail);
  const {
    data: emailDetail,
    isLoading: emailDetailLoading,
    isError: emailDetailError,
    error: emailDetailErrorObj,
    refetch: refetchEmailDetail,
  } = useEmailDetail(emailUuid, !!selectedEmail);

  function stripHtml(s?: string): string {
    if (!s) return "";
    return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  function handleEditInteraction(payload: InteractionPayload) {
    if (!payload.activity) return;
    // The display modal reads linkedinUrl from payload.raw first; mirror that into the
    // activity so formsFromActivity() can pre-fill the edit field.
    const rawLinkedinUrl = typeof payload.raw?.linkedinUrl === 'string' ? payload.raw.linkedinUrl.trim() : '';
    const hasLinkedinUrl =
      (typeof (payload.activity.metadata as Record<string, unknown> | undefined)?.linkedinUrl === 'string' &&
        ((payload.activity.metadata as Record<string, unknown>).linkedinUrl as string).trim()) ||
      (typeof payload.activity.linkedinUrl === 'string' && payload.activity.linkedinUrl.trim());
    if (rawLinkedinUrl && !hasLinkedinUrl) {
      setEditingActivity({ ...payload.activity, metadata: { ...(payload.activity.metadata || {}), linkedinUrl: rawLinkedinUrl } });
    } else {
      setEditingActivity(payload.activity);
    }
  }

  function handleDeleteInteraction(payload: InteractionPayload) {
    if (!payload.activityId) return;
    const label = payload.activityType || payload.interactionType || "Activity";
    setDeletingActivity({
      activityId: payload.activityId,
      label: label.charAt(0).toUpperCase() + label.slice(1).toLowerCase(),
      snippet: stripHtml(payload.activityText).slice(0, 80) || undefined,
    });
  }

  useEffect(() => {
    const onLogged = (e: Event) => {
      const detail = (e as CustomEvent).detail as { contactId?: string } | undefined;
      if (!detail?.contactId || detail.contactId === contactId) refresh();
    };
    window.addEventListener("contact-activity-logged", onLogged);
    return () => window.removeEventListener("contact-activity-logged", onLogged);
  }, [contactId, refresh]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const { scrollHeight, scrollTop, clientHeight } = container;
      if (scrollHeight - scrollTop - clientHeight < 80 && hasMoreEmails) loadMoreEmails();
    };
    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [hasMoreEmails, loadMoreEmails]);

  function openInteractionModal(payload: InteractionPayload, ts: string) {
    const activityId = payload.activityId;
    // Serve from module-level cache instantly; otherwise null until fetch
    const cached = activityId ? (ACTIVITY_CACHE.get(activityId) ?? null) : null;
    setSelectedInteraction({ payload, timestamp: ts });
    setCurrentModalActivity(cached);

    if (activityId && !cached) {
      activityApi.getActivity(activityId)
        .then((full) => {
          ACTIVITY_CACHE.set(activityId, full);
          setCurrentModalActivity(full); // React state — survives all re-renders
        })
        .catch(() => {});
    }
  }

  // Close filter menu on outside click
  useEffect(() => {
    if (!filterMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (filterBtnRef.current && !filterBtnRef.current.contains(e.target as Node)) {
        setFilterMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [filterMenuOpen]);

  const activeFilter = FILTER_OPTIONS.find((f) => f.id === filterType) || FILTER_OPTIONS[0];
  const filteredPast = pastItems.filter((item) => matchesFilter(item, filterType));
  const filteredUpcoming = upcomingItems.filter((item) => matchesFilter(item, filterType));

  function renderItem(item: TimelineActivityItem) {
    switch (item.type) {
      case "email-card":
        return <TimelineEmailCard key={item.id} email={item.payload as EmailPayload} onOpen={setSelectedEmail} />;
      case "meeting-card":
      case "upcoming-meeting":
        return (
          <TimelineMeetingCard
            key={item.id}
            meeting={item.payload as MeetingPayload}
            onOpen={() => setSelectedMeetingCard(item.payload as MeetingPayload)}
          />
        );
      case "interaction":
      default:
        return (
          <TimelineInteractionItem
            key={item.id}
            item={item.payload as InteractionPayload}
            timestamp={item.timestamp}
            isFuture={!item.isPast}
            onEdit={handleEditInteraction}
            onDelete={handleDeleteInteraction}
            onOpen={(payload, ts) => openInteractionModal(payload, ts)}
          />
        );
    }
  }

  const isEmpty = !isLoading && filteredPast.length === 0 && filteredUpcoming.length === 0;

  return (
    <>
      <Card className={`flex flex-col bg-transparent ${isEmpty && filterType === "all" ? "" : "h-full"}`}>
        {/* ── Header ── */}
        <CardHeader className="pb-2 pt-3 px-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-teams-primary flex-shrink-0" />
            <span className="text-sm font-semibold text-teams-foreground flex-1">Timeline</span>

            {/* Filter pill */}
            <div className="relative" ref={filterBtnRef}>
              <button
                type="button"
                onClick={() => setFilterMenuOpen((v) => !v)}
                className="flex items-center gap-1 text-[11px] rounded-full px-2.5 py-1 transition-colors"
                style={{
                  color: filterType !== "all" ? "#9092d8" : "hsl(var(--muted-foreground))",
                  border: `1px solid ${filterType !== "all" ? "#2d3175" : "hsl(var(--border))"}`,
                  background: "transparent",
                  lineHeight: 1.4,
                }}
              >
                <span>{activeFilter.label}</span>
                <ChevronDown style={{ width: 10, height: 10 }} />
              </button>

              {filterMenuOpen && (
                <div
                  className="absolute right-0 z-50"
                  style={{
                    top: "calc(100% + 6px)",
                    width: 160,
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 6,
                    padding: 4,
                    boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
                  }}
                >
                  {FILTER_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => { setFilterType(opt.id); setFilterMenuOpen(false); }}
                      className="flex items-center gap-2 w-full rounded px-2 py-1.5 transition-colors"
                      style={{ background: opt.id === filterType ? "hsl(var(--muted))" : "transparent" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "hsl(var(--muted))"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = opt.id === filterType ? "hsl(var(--muted))" : "transparent"; }}
                    >
                      {opt.id === filterType && (
                        <svg width="10" height="10" viewBox="0 0 20 20" style={{ color: "#444791", flexShrink: 0 }}>
                          <polyline points="3 10 8 15 17 5" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                      {opt.id !== filterType && <span style={{ width: 10, flexShrink: 0 }} />}
                      <span style={{ font: "400 12px/17px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))" }}>{opt.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* + Add button */}
            <button
              type="button"
              onClick={() => setLogDialogOpen(true)}
              className="flex items-center gap-1 text-[11px] font-medium text-white rounded transition-colors"
              style={{ background: "#444791", padding: "4px 10px", lineHeight: 1.4 }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#3a3e7e"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "#444791"; }}
            >
              <span style={{ fontSize: 13, lineHeight: 1 }}>+</span>
              <span>Add</span>
            </button>
          </div>
        </CardHeader>

        <LogActivityDialog
          open={logDialogOpen}
          onOpenChange={setLogDialogOpen}
          contactId={contactId}
          contactName={contactName}
          contactEmail={contactEmail}
          contactAvatarUrl={contactAvatarUrl}
          onSuccess={refresh}
        />

        <LogActivityDialog
          mode="edit"
          activity={editingActivity}
          open={!!editingActivity}
          onOpenChange={(open) => { if (!open) setEditingActivity(null); }}
          contactId={contactId}
          contactName={contactName}
          contactEmail={contactEmail}
          contactAvatarUrl={contactAvatarUrl}
          onSuccess={() => { setEditingActivity(null); refresh(); }}
        />

        <DeleteActivityDialog
          activity={deletingActivity}
          open={!!deletingActivity}
          onClose={() => setDeletingActivity(null)}
          onSuccess={() => { setDeletingActivity(null); refresh(); }}
        />

        <CardContent className="flex-1 min-h-0 overflow-y-auto p-0" ref={scrollContainerRef}>
          {/* Full skeleton */}
          {isLoading && pastItems.length === 0 && upcomingItems.length === 0 && (
            <TimelineSkeletonRows count={6} />
          )}

          {/* Empty state */}
          {isEmpty && (
            <div className="flex flex-col items-center justify-center h-32 text-center px-4">
              <p className="text-sm text-muted-foreground">
                {filterType !== "all" ? `No ${activeFilter.label.toLowerCase()} found` : "No timeline activities found"}
              </p>
            </div>
          )}

          {/* Upcoming zone — dashed connector */}
          {filteredUpcoming.length > 0 && (
            <div className="relative">
              <div
                className="absolute pointer-events-none"
                style={{ left: 23.5, top: 22, bottom: -6, width: 1, zIndex: 0, backgroundImage: "repeating-linear-gradient(to bottom, hsl(var(--border)) 0 4px, transparent 4px 9px)" }}
              />
              <div className="flex flex-col gap-2.5">
                {filteredUpcoming.map((item) => renderItem(item))}
              </div>
            </div>
          )}

          {/* Today divider */}
          <div className="relative z-10 flex items-center gap-2.5 px-2 py-3">
            <div className="flex-1" style={{ height: 1.5, background: "#444791" }} />
            <div style={{ font: "600 10px/14px var(--font-sans, sans-serif)", letterSpacing: "0.06em", textTransform: "uppercase", color: "#ffffff", background: "#444791", borderRadius: 9999, padding: "2px 9px", whiteSpace: "nowrap" }}>
              {`Today · ${format(new Date(), "MMM d")}`}
            </div>
            <div className="flex-1" style={{ height: 1.5, background: "#444791" }} />
          </div>

          {/* Past zone — solid connector */}
          {filteredPast.length > 0 && (
            <div className="relative">
              <div
                className="absolute pointer-events-none"
                style={{ left: 23.5, top: -6, bottom: 16, width: 1, zIndex: 0, background: "hsl(var(--border))" }}
              />
              <div className="flex flex-col gap-2.5">
                {filteredPast.map((item) => renderItem(item))}
              </div>
            </div>
          )}

          {/* Partial skeleton */}
          {!isLoading && (pendingLoaders.emails || pendingLoaders.meetings || pendingLoaders.interactions) && (
            <div className="px-3 pb-1">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="flex-1 h-px bg-muted-foreground/20" />
                <span className="text-[10px] text-muted-foreground/50 whitespace-nowrap">loading more…</span>
                <div className="flex-1 h-px bg-muted-foreground/20" />
              </div>
              <TimelineSkeletonRows count={3} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Email detail dialog ── */}
      {selectedEmail && (() => {
        const emailFrom = getEmailFrom(selectedEmail);
        const emailTo = getEmailTo(selectedEmail);
        const emailCc = getEmailCc(selectedEmail);
        const emailDate = getEmailDateStr(selectedEmail);
        const subject = getEmailSubject(selectedEmail);
        const hasAttachments = !!(selectedEmail.hasAttachments || selectedEmail.HasAttachments);
        type EmailParticipant = { initials: string; name: string; role: string; status: string };
        const emailParticipants: EmailParticipant[] = [];
        if (emailFrom) emailParticipants.push({ initials: attendeeInitials(emailFrom), name: emailFrom, role: "", status: "From" });
        if (emailTo) emailTo.split(",").map((s) => s.trim()).filter(Boolean).forEach((addr) =>
          emailParticipants.push({ initials: attendeeInitials(addr), name: addr, role: "", status: "To" })
        );
        if (emailCc) emailCc.split(",").map((s) => s.trim()).filter(Boolean).forEach((addr) =>
          emailParticipants.push({ initials: attendeeInitials(addr), name: addr, role: "", status: "Cc" })
        );

        return (
          <Dialog open onOpenChange={(open) => { if (!open) setSelectedEmail(null); }}>
            <DialogContent
              className="p-0 overflow-hidden max-w-[420px] gap-0 max-h-[82vh] [&>button:last-child]:hidden"
              style={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
            >
              <DialogTitle className="sr-only">Email details</DialogTitle>

              {/* Header */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "14px 16px 0", minWidth: 0 }}>
                <div style={{ width: 30, height: 30, flexShrink: 0, borderRadius: "50%", background: "hsl(var(--muted))", border: "1px solid hsl(var(--border))", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
                  <Mail style={{ width: 15, height: 15, color: "hsl(var(--muted-foreground))" }} />
                </div>
                <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                  <div title={subject} style={{ font: "600 14px/19px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {subject}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 1 }}>
                    {emailDate && (
                      <span style={{ font: "400 11.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>{emailDate}</span>
                    )}
                    {hasAttachments && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 3, font: "400 11px/14px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
                        <span>·</span>
                        <Paperclip style={{ width: 10, height: 10 }} />
                        <span>Attachments</span>
                      </span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEmail(null)}
                  style={{ width: 24, height: 24, flexShrink: 0, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: "hsl(var(--muted-foreground))", background: "transparent", border: "none", cursor: "pointer" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "hsl(var(--muted))"; (e.currentTarget as HTMLButtonElement).style.color = "hsl(var(--popover-foreground))"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "hsl(var(--muted-foreground))"; }}
                >
                  <X style={{ width: 12, height: 12 }} />
                </button>
              </div>

              {/* Participants list */}
              {emailParticipants.length > 0 && (
                <div style={{ margin: "12px 16px 0" }}>
                  <div style={{ font: "600 10.5px/14px var(--font-sans, sans-serif)", letterSpacing: "0.05em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", marginBottom: 9 }}>
                    Participants · {emailParticipants.length}
                  </div>
                  <div className="scrollbar-visible" style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 104, overflowY: "auto", paddingRight: 4 }}>
                    {emailParticipants.map((p, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <PersonAvatar name={p.name} email={p.name} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ font: "500 12.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.name}</div>
                        </div>
                        <div style={{ font: "500 11px/14px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", flexShrink: 0 }}>{p.status}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Email body */}
              <div style={{ margin: "12px 16px 0", overflowY: "auto", maxHeight: "40vh" }}>
                {emailDetailLoading ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "16px 0", font: "400 13px/18px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
                    <Loader2 style={{ width: 14, height: 14, animation: "spin 1s linear infinite" }} />
                    Loading email…
                  </div>
                ) : emailDetailError ? (
                  <div style={{ padding: "12px 0", font: "400 12.5px/18px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
                    <p>
                      {String(emailDetailErrorObj instanceof Error ? emailDetailErrorObj.message : "") === "403"
                        ? "You don't have access to the full content of this email."
                        : String(emailDetailErrorObj instanceof Error ? emailDetailErrorObj.message : "") === "404"
                        ? "This message is no longer available."
                        : "Couldn't load the full email."}
                    </p>
                    <button type="button" onClick={() => refetchEmailDetail()} style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6, font: "500 12px/16px var(--font-sans, sans-serif)", color: "#444791", background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                      <RefreshCw style={{ width: 12, height: 12 }} /> Retry
                    </button>
                  </div>
                ) : (() => {
                  const fullBody = extractEmailBody(emailDetail) || extractEmailBody(selectedEmail as Record<string, unknown>);
                  if (!fullBody) return (
                    <div style={{ font: "400 12.5px/18px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", padding: "8px 0" }}>No content available.</div>
                  );
                  return looksLikeHtml(fullBody) ? (
                    <div
                      className="rounded-md overflow-auto [&_a]:underline [&_img]:max-w-full"
                      style={{ background: "#ffffff", color: "#242424", padding: "14px 16px", fontSize: 13, lineHeight: 1.5, borderRadius: 6 }}
                      dangerouslySetInnerHTML={{ __html: sanitizeEmailHtml(fullBody) }}
                    />
                  ) : (
                    <div style={{ background: "hsl(var(--muted))", border: "1px solid hsl(var(--border))", borderRadius: 6, padding: "11px 13px", font: "400 12.5px/18px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
                      {fullBody}
                    </div>
                  );
                })()}
              </div>

              {/* Replies */}
              {Array.isArray(selectedEmail.replies) && selectedEmail.replies.length > 0 && (
                <div style={{ margin: "10px 16px 0" }}>
                  <div style={{ font: "600 10.5px/14px var(--font-sans, sans-serif)", letterSpacing: "0.05em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", marginBottom: 8 }}>
                    {selectedEmail.replies.length} {selectedEmail.replies.length === 1 ? "reply" : "replies"}
                  </div>
                  {selectedEmail.replies.map((reply, idx) => (
                    <div key={idx} style={{ borderLeft: "2px solid hsl(var(--border))", paddingLeft: 12, marginBottom: 10 }}>
                      <div style={{ font: "400 11.5px/15px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", marginBottom: 4 }}>{getEmailFrom(reply)}</div>
                      <div style={{ font: "400 12.5px/18px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{getEmailBody(reply) || "No content."}</div>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ height: 14 }} />
            </DialogContent>
          </Dialog>
        );
      })()}

      {/* ── Meeting card dark modal ── */}
      {selectedMeetingCard && (() => {
        const m = selectedMeetingCard;
        const attendees = m.raw.eventAttendees || [];
        const meetingId = m.raw.id || m.raw.eventid || m.id;
        const canNavigate = !!meetingId;
        const formatMeetingTime = (s: string) => { try { return format(new Date(s), "MMM d, yyyy · h:mm a"); } catch { return s; } };
        const formatEnd = (s: string) => { try { return format(new Date(s), "h:mm a"); } catch { return ""; } };

        return (
          <Dialog open onOpenChange={(open) => { if (!open) setSelectedMeetingCard(null); }}>
            <DialogContent
              className="p-0 overflow-y-auto scrollbar-visible max-w-[400px] gap-0 max-h-[80vh] [&>button:last-child]:hidden"
              style={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
            >
              <DialogTitle className="sr-only">Meeting details</DialogTitle>

              {/* Header */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "14px 16px 0", minWidth: 0 }}>
                {/* Meeting disk — matches timeline card */}
                <div style={{ width: 30, height: 30, flexShrink: 0, borderRadius: "50%", background: "hsl(var(--muted))", border: "1px solid hsl(var(--border))", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
                  <Calendar style={{ width: 15, height: 15, color: "hsl(var(--muted-foreground))" }} />
                </div>

                {/* Title + time */}
                <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                  <div title={m.subject || "(no subject)"} style={{ font: "600 14px/19px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {m.subject || "(no subject)"}
                  </div>
                  <div style={{ font: "400 11.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", marginTop: 1 }}>
                    {formatMeetingTime(m.start)}{m.end ? ` – ${formatEnd(m.end)}` : ""}
                  </div>
                </div>

                {/* Open in new tab + close */}
                <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                  {canNavigate && (
                    <button
                      type="button"
                      title="Open meeting"
                      onClick={() => {
                        setSelectedMeetingCard(null);
                        if (onMeetingClick) {
                          onMeetingClick({ id: meetingId, subject: m.subject, start: m.start, end: m.end, location: m.location });
                        } else {
                          navigate(`/m/${meetingId}`);
                        }
                      }}
                      style={{ width: 24, height: 24, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: "#444791", background: "transparent", border: "none", cursor: "pointer" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "hsl(var(--muted))"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; }}
                    >
                      <ExternalLink style={{ width: 13, height: 13 }} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedMeetingCard(null)}
                    style={{ width: 24, height: 24, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: "hsl(var(--muted-foreground))", background: "transparent", border: "none", cursor: "pointer" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "hsl(var(--muted))"; (e.currentTarget as HTMLButtonElement).style.color = "hsl(var(--popover-foreground))"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "hsl(var(--muted-foreground))"; }}
                  >
                    <X style={{ width: 12, height: 12 }} />
                  </button>
                </div>
              </div>

              {/* Meta row */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 16px 0", flexWrap: "wrap" }}>
                {m.isOnline && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "400 11.5px/16px var(--font-sans, sans-serif)", color: "#444791" }}>
                    <Video style={{ width: 12, height: 12 }} />
                    Online
                  </span>
                )}
                {m.location && !m.isOnline && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "400 11.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
                    <MapPin style={{ width: 12, height: 12 }} />
                    {m.location}
                  </span>
                )}
                <span style={{ display: "inline-flex", alignItems: "center", gap: 4, font: "400 11.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
                  <Users style={{ width: 12, height: 12 }} />
                  {m.attendeeCount} attendee{m.attendeeCount !== 1 ? "s" : ""}
                </span>
                {m.providerId && (
                  <img
                    src={`https://wcst01.blob.core.windows.net/provider/${m.providerId}.png`}
                    alt="provider"
                    style={{ width: 13, height: 13, objectFit: "contain" }}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                  />
                )}
              </div>

              {/* Attendees list */}
              {attendees.length > 0 && (
                <div style={{ margin: "12px 16px 0" }}>
                  <div style={{ font: "600 10px/14px var(--font-sans, sans-serif)", letterSpacing: "0.06em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", marginBottom: 8 }}>
                    Attendees · {attendees.length}
                  </div>
                  <div className="scrollbar-visible" style={{ display: "flex", flexDirection: "column", gap: 7, maxHeight: 124, overflowY: "auto", paddingRight: 4 }}>
                    {attendees.map((att, i) => {
                      return (
                        <div key={i} style={{ display: "flex", alignItems: "center", gap: 9 }}>
                          <PersonAvatar name={att.name} email={att.email} image={att.profileimage} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            {att.name && <div style={{ font: "500 12.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{att.name}</div>}
                            <div style={{ font: "400 11px/14px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{att.email}</div>
                          </div>
                          {att.isorganizer && (
                            <span style={{ font: "400 10px/13px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", flexShrink: 0 }}>Organizer</span>
                          )}
                          {att.isuser && !att.isorganizer && (
                            <span style={{ font: "400 10px/13px var(--font-sans, sans-serif)", color: "#2cb6d0", flexShrink: 0 }}>You</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div style={{ height: 14 }} />
            </DialogContent>
          </Dialog>
        );
      })()}

      {/* ── Interaction detail modal ── */}
      {selectedInteraction && (() => {
        const { payload, timestamp } = selectedInteraction;
        const isTask = (payload.interactionType || "").toLowerCase().replace(/\s+/g, "") === "task";
        const meta = (payload.activity?.metadata || {}) as Record<string, unknown>;
        const raw = (payload.raw || {}) as Record<string, unknown>;
        const isCompleted = isTask && (meta.isCompleted === true || raw.isCompleted === true || raw.is_completed === true);
        const isMilestone = ["stagechange","dealstagechanged","dealcreated"].includes((payload.interactionType || "").toLowerCase().replace(/\s+/g, ""));
        const { Icon, label, diskBg, diskBorder, iconColor } = getInteractionDetails(payload.interactionType, { isCompleted, isMilestone });
        const subject = isSubjectType(payload.interactionType) ? getSubject(payload) : "";
        const fullText =
          (typeof raw.note === "string" && (raw.note as string).trim()) ||
          (typeof raw.body === "string" && (raw.body as string).trim()) ||
          (payload.activity?.note && payload.activity.note.trim()) ||
          payload.activityText || "";
        const stripPrefix = (t: string) => { const i = t.indexOf(": "); return i !== -1 ? t.slice(i + 2).trim() : t; };
        const bodyText = stripPrefix(fullText) || fullText;
        const displayTitle = subject || stripPrefix(payload.activityText || "") || label;
        // currentModalActivity is React state set in openInteractionModal — never lost to re-renders
        const { rows, attendees: modalAttendees } = buildInteractionRows(payload, contactName, currentModalActivity, contactEmail);

        const isDm = ["dm", "directmessage", "message"].includes((payload.interactionType || "").toLowerCase().replace(/\s+/g, ""));
        const linkedinUrl =
          (typeof raw.linkedinUrl === "string" && raw.linkedinUrl.trim()) ||
          (typeof meta.linkedinUrl === "string" && (meta.linkedinUrl as string).trim()) || "";

        const formatTimestamp = (ts: string) => {
          try { return format(new Date(ts), "MMM d, yyyy · h:mm a"); } catch { return ts; }
        };

        return (
          <Dialog open onOpenChange={(open) => { if (!open) { setSelectedInteraction(null); setCurrentModalActivity(null); } }}>
            <DialogContent
              className="p-0 overflow-hidden max-w-[360px] gap-0 [&>button:last-child]:hidden"
              style={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8 }}
            >
              <DialogTitle className="sr-only">{label} details</DialogTitle>

              {/* Header */}
              <div style={{ display: "flex", alignItems: "flex-start", gap: 11, padding: "14px 16px 0", minWidth: 0 }}>
                {/* Icon disk — matches timeline card */}
                <div style={{ width: 30, height: 30, flexShrink: 0, borderRadius: "50%", background: diskBg, border: diskBorder, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
                  <Icon style={{ color: iconColor, fontSize: 15 }} />
                </div>

                {/* Title + date/time */}
                <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
                  <div title={displayTitle} style={{ font: "600 14px/19px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {displayTitle}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 1 }}>
                    <span style={{ font: "400 11.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
                      {formatTimestamp(timestamp)}
                    </span>
                    {payload.providerId && (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <span style={{ color: "hsl(var(--muted-foreground))", fontSize: 11 }}>·</span>
                        <img
                          src={`https://wcst01.blob.core.windows.net/provider/${payload.providerId}.png`}
                          alt="provider"
                          style={{ width: 11, height: 11, objectFit: "contain" }}
                          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                        />
                      </span>
                    )}
                  </div>
                </div>

                {/* Single close button */}
                <button
                  type="button"
                  onClick={() => { setSelectedInteraction(null); setCurrentModalActivity(null); }}
                  style={{ width: 24, height: 24, flexShrink: 0, borderRadius: 4, display: "flex", alignItems: "center", justifyContent: "center", color: "hsl(var(--muted-foreground))", background: "transparent", border: "none", cursor: "pointer" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "hsl(var(--muted))"; (e.currentTarget as HTMLButtonElement).style.color = "hsl(var(--popover-foreground))"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "hsl(var(--muted-foreground))"; }}
                >
                  <X style={{ width: 12, height: 12 }} />
                </button>
              </div>

              {/* Metadata grid */}
              {rows.length > 0 && (
                <div style={{ padding: "12px 16px 2px", display: "grid", gridTemplateColumns: "80px 1fr", rowGap: 7, columnGap: 10 }}>
                  {rows.map((row, i) => {
                    const cu = row.isUser ? getCurrentUser() : null;
                    const contactInitials = row.isContact
                      ? row.value.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((w: string) => w[0]?.toUpperCase() || '').join('') || '?'
                      : null;
                    return (
                      <span key={i} style={{ display: "contents" }}>
                        <span style={{ font: "400 11.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", display: "flex", alignItems: "center" }}>{row.label}</span>
                        {cu ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                            <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#44479120", border: "1px solid #44479140", color: "#444791", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, flexShrink: 0 }}>
                              {cu.initials}
                            </span>
                            <span style={{ font: "400 12.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))" }}>{cu.name}</span>
                          </span>
                        ) : row.isContact ? (
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 7, minWidth: 0 }}>
                            <span style={{ width: 22, height: 22, borderRadius: "50%", background: "#a78bfa20", border: "1px solid #a78bfa40", color: "#a78bfa", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, flexShrink: 0 }}>
                              {contactInitials}
                            </span>
                            <span style={{ font: "400 12.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.value}</span>
                          </span>
                        ) : (
                          <span style={{ font: "400 12.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", display: "flex", alignItems: "center", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{row.value}</span>
                        )}
                      </span>
                    );
                  })}
                </div>
              )}

              {/* LinkedIn URL — DM activities */}
              {isDm && linkedinUrl && (
                <div style={{ padding: "7px 16px 2px", display: "grid", gridTemplateColumns: "80px 1fr", columnGap: 10, alignItems: "center" }}>
                  <span style={{ font: "400 11.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", display: "flex", alignItems: "center" }}>LinkedIn</span>
                  <a
                    href={linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={linkedinUrl}
                    style={{ display: "inline-flex", alignItems: "center", gap: 6, font: "400 12.5px/16px var(--font-sans, sans-serif)", color: "#9092d8", textDecoration: "none", minWidth: 0, overflow: "hidden" }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" style={{ flexShrink: 0 }}>
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zM8.34 18.34V9.99H5.67v8.35h2.67zM7 8.84a1.55 1.55 0 1 0 0-3.1 1.55 1.55 0 0 0 0 3.1zm11.34 9.5v-4.58c0-2.45-1.31-3.59-3.06-3.59-1.41 0-2.04.78-2.39 1.32v-1.13h-2.67c.04.75 0 8.35 0 8.35h2.67v-4.66c0-.24.02-.48.09-.65.19-.48.63-.97 1.37-.97.97 0 1.36.74 1.36 1.82v4.46h2.67z" />
                    </svg>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{linkedinUrl}</span>
                  </a>
                </div>
              )}

              {/* Attendees — vertical list with avatars */}
              {modalAttendees.length > 0 && (
                <div style={{ margin: "12px 16px 0" }}>
                  <div style={{ font: "600 10px/14px var(--font-sans, sans-serif)", letterSpacing: "0.05em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", marginBottom: 9 }}>
                    Attendees · {modalAttendees.length}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {modalAttendees.map((att, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        <span style={{ width: 24, height: 24, flexShrink: 0, borderRadius: "50%", background: "#8B5CF620", border: "1px solid #8B5CF640", color: "#a78bfa", display: "flex", alignItems: "center", justifyContent: "center", font: "600 9px/1 var(--font-sans, sans-serif)" }}>
                          {attendeeInitials(att)}
                        </span>
                        <span style={{ flex: 1, minWidth: 0, font: "400 12.5px/16px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {att}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Body content */}
              {bodyText && (
                <div style={{ margin: "10px 16px 0", background: "hsl(var(--muted))", border: "1px solid hsl(var(--border))", borderRadius: 6, padding: "11px 13px", font: "400 12.5px/18px var(--font-sans, sans-serif)", color: "hsl(var(--popover-foreground))", whiteSpace: "pre-line", wordBreak: "break-word" }}>
                  {bodyText}
                </div>
              )}

              <div style={{ height: 14 }} />
            </DialogContent>
          </Dialog>
        );
      })()}
    </>
  );
}
