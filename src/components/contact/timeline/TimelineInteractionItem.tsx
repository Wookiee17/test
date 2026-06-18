import React from "react";
import {
  Mail20Regular,
  Chat20Regular,
  CalendarLtr20Regular,
  Video20Regular,
  Mic20Regular,
  Call20Regular,
  Note20Regular,
  TaskListSquareLtr20Regular,
  Edit20Regular,
  Delete20Regular,
  CheckmarkCircle20Regular,
  Flag20Regular,
} from "@fluentui/react-icons";
import { formatDistanceToNow } from "date-fns";
import type { InteractionPayload } from "./types";

interface TimelineInteractionItemProps {
  item: InteractionPayload;
  timestamp: string;
  isFuture?: boolean;
  onEdit?: (item: InteractionPayload) => void;
  onDelete?: (item: InteractionPayload) => void;
  onOpen?: (item: InteractionPayload, timestamp: string) => void;
}

export function isExpandableDmType(type: string | undefined): boolean {
  const normalized = (type || "").toLowerCase().replace(/\s+/g, "");
  return normalized === "dm" || normalized === "directmessage" || normalized === "message";
}

type InteractionDetails = {
  Icon: React.ComponentType<{ style?: React.CSSProperties; className?: string }>;
  color: string;
  label: string;
  diskBg: string;
  diskBorder: string;
  iconColor: string;
};

export function getInteractionDetails(type: string, opts?: { isFuture?: boolean; isCompleted?: boolean; isMilestone?: boolean }): InteractionDetails {
  const normalized = type.toLowerCase().replace(/\s+/g, "");
  const future = opts?.isFuture;
  const completed = opts?.isCompleted;
  const milestone = opts?.isMilestone;

  const futureDisk = (color: string) => ({ diskBg: `color-mix(in oklab, ${color} 12%, hsl(var(--background)))`, diskBorder: `1px dashed ${color}`, iconColor: color });
  const milestoneDisk = { diskBg: "#1a1c40", diskBorder: "1px solid #2d3175", iconColor: "#444791" };
  const greenDisk = { diskBg: "color-mix(in oklab, #107c41 25%, hsl(var(--muted)))", diskBorder: "1px solid color-mix(in oklab, #107c41 45%, hsl(var(--border)))", iconColor: "color-mix(in oklab, #107c41 70%, hsl(var(--muted-foreground)))" };

  const coloredDisk = (color: string) => ({
    diskBg: `color-mix(in oklab, ${color} 18%, hsl(var(--muted)))`,
    diskBorder: `1px solid color-mix(in oklab, ${color} 35%, hsl(var(--border)))`,
    iconColor: color,
  });

  switch (normalized) {
    case "email":
    case "emaillog": {
      const disk = milestone ? milestoneDisk : completed ? greenDisk : future ? futureDisk("#EF4444") : coloredDisk("#EF4444");
      return { Icon: Mail20Regular, color: "#EF4444", label: "Email", ...disk };
    }
    case "event":
    case "calendarevent":
    case "meetinginvite":
    case "invite":
    case "meeting": {
      const disk = milestone ? milestoneDisk : completed ? greenDisk : future ? futureDisk("#8B5CF6") : coloredDisk("#8B5CF6");
      return { Icon: CalendarLtr20Regular, color: "#8B5CF6", label: "Meeting", ...disk };
    }
    case "videonote":
    case "video": {
      const disk = milestone ? milestoneDisk : completed ? greenDisk : future ? futureDisk("#F59E0B") : coloredDisk("#F59E0B");
      return { Icon: Video20Regular, color: "#F59E0B", label: "Video Note", ...disk };
    }
    case "voicenote":
    case "voicemessage":
    case "voice": {
      const disk = milestone ? milestoneDisk : completed ? greenDisk : future ? futureDisk("#10B981") : coloredDisk("#10B981");
      return { Icon: Mic20Regular, color: "#10B981", label: "Voice Note", ...disk };
    }
    case "dm":
    case "directmessage":
    case "message": {
      const disk = milestone ? milestoneDisk : completed ? greenDisk : future ? futureDisk("#444791") : coloredDisk("#444791");
      return { Icon: Chat20Regular, color: "#444791", label: "DM", ...disk };
    }
    case "call": {
      const disk = milestone ? milestoneDisk : completed ? greenDisk : future ? futureDisk("#EC4899") : coloredDisk("#EC4899");
      return { Icon: Call20Regular, color: "#EC4899", label: "Call", ...disk };
    }
    case "note": {
      const disk = milestone ? milestoneDisk : completed ? greenDisk : future ? futureDisk("#0EA5E9") : coloredDisk("#0EA5E9");
      return { Icon: Note20Regular, color: "#0EA5E9", label: "Note", ...disk };
    }
    case "task": {
      const disk = milestone ? milestoneDisk : completed ? greenDisk : future ? futureDisk("#22C55E") : coloredDisk("#22C55E");
      if (completed) return { Icon: CheckmarkCircle20Regular, color: "#22C55E", label: "Task", ...disk };
      return { Icon: TaskListSquareLtr20Regular, color: "#22C55E", label: "Task", ...disk };
    }
    case "stagechange":
    case "dealstagechanged":
    case "dealcreated":
      return { Icon: Flag20Regular, color: "#444791", label: "Stage Change", ...milestoneDisk };
    default: {
      const disk = future ? futureDisk("#6B7280") : coloredDisk("#6B7280");
      return { Icon: Note20Regular, color: "#6B7280", label: type || "Activity", ...disk };
    }
  }
}

export function formatRelativeTime(timestamp: string): string {
  try {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
      .replace(/^about /, "")
      .replace("less than a minute ago", "just now");
  } catch {
    return timestamp;
  }
}

function formatDueDate(iso: unknown): string | null {
  if (typeof iso !== "string" || !iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function getSubject(item: InteractionPayload): string {
  const actMeta = ((item.activity?.metadata) || {}) as Record<string, unknown>;
  const raw = (item.raw || {}) as Record<string, unknown>;
  const rawMeta = ((raw.metadata) || {}) as Record<string, unknown>;
  for (const v of [
    item.activity?.subject,
    actMeta.subject, actMeta.title, actMeta.meetingTitle, actMeta.name,
    raw.subject, raw.title, raw.meetingTitle, raw.name,
    rawMeta.subject, rawMeta.title, rawMeta.meetingTitle, rawMeta.name,
  ]) {
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

export function isSubjectType(type: string): boolean {
  const n = (type || "").toLowerCase().replace(/\s+/g, "");
  return n === "email" || n === "dm" || n === "directmessage" || n === "message" || n === "meeting";
}

function getDirectionBadge(interactionType: string, raw: Record<string, unknown>, meta?: Record<string, unknown>): "out" | "in" | null {
  const n = (interactionType || "").toLowerCase().replace(/\s+/g, "");
  const s = (v: unknown) => (typeof v === "string" ? v : typeof v === "object" && v !== null ? ((v as Record<string, unknown>).value as string | undefined) || "" : "") || "";

  // Email
  if (n === "email" || n === "emaillog") {
    const dir = s(meta?.emailDirection) || s(meta?.direction) || s(raw.emailDirection) || s(raw.direction) || s(raw.Direction) || "";
    if (/sent|out/i.test(dir)) return "out";
    if (/received|in/i.test(dir)) return "in";
    return null;
  }

  // Call
  if (n === "call") {
    const dir = s(meta?.callDirection) || s(meta?.direction) || s(raw.callDirection) || s(raw.call_direction) || s(raw.direction) || s(raw.Direction) || "";
    if (/out/i.test(dir)) return "out";
    if (/in/i.test(dir)) return "in";
    return null;
  }

  // DM
  if (n === "dm" || n === "directmessage" || n === "message") {
    const dir = s(meta?.dmDirection) || s(meta?.direction) || s(raw.direction) || s(raw.Direction) || "";
    if (/sent|out/i.test(dir)) return "out";
    if (/received|in/i.test(dir)) return "in";
    return null;
  }

  // Meeting invites
  if (n === "meeting" || n === "calendarevent" || n === "meetinginvite" || n === "invite" || n === "event") {
    const dir = s(meta?.direction) || s(raw.direction) || s(raw.Direction) || "";
    if (/sent|out/i.test(dir)) return "out";
    if (/received|in/i.test(dir)) return "in";
    return null;
  }

  return null;
}

function DirectionBadge({ direction }: { direction: "out" | "in" }) {
  const isOut = direction === "out";
  return (
    <div
      style={{
        position: "absolute",
        right: -3,
        top: -3,
        width: 14,
        height: 14,
        borderRadius: "50%",
        background: "hsl(var(--background))",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: isOut ? "#444791" : "hsl(var(--muted-foreground))",
        zIndex: 2,
      }}
    >
      {isOut ? (
        <svg width="8" height="8" viewBox="0 0 8 8">
          <path d="M2.2 5.8 5.8 2.2 M5.8 2.2 H3 M5.8 2.2 V5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ) : (
        <svg width="8" height="8" viewBox="0 0 8 8">
          <path d="M5.8 2.2 2.2 5.8 M2.2 5.8 H5 M2.2 5.8 V3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      )}
    </div>
  );
}

function ProviderBadge({ providerId }: { providerId: string }) {
  return (
    <div
      style={{
        position: "absolute",
        left: -5,
        bottom: -5,
        width: 15,
        height: 15,
        borderRadius: 5,
        background: "hsl(var(--background))",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2,
        overflow: "hidden",
      }}
    >
      <img
        src={`https://wcst01.blob.core.windows.net/provider/${providerId}.png`}
        alt="provider"
        style={{ width: 11, height: 11, objectFit: "contain" }}
        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
      />
    </div>
  );
}

export default function TimelineInteractionItem({ item, timestamp, isFuture = false, onEdit, onDelete, onOpen }: TimelineInteractionItemProps) {
  const isTask = item.interactionType?.toLowerCase().replace(/\s+/g, "") === "task";
  const meta = (item.activity?.metadata || {}) as Record<string, unknown>;
  const raw = (item.raw || {}) as Record<string, unknown>;
  const isCompleted = isTask && (meta.isCompleted === true || raw.isCompleted === true || raw.is_completed === true);
  const dueDate = isTask ? formatDueDate(meta.dueDate ?? raw.dueDate ?? raw.due_date) : null;

  const normalized = item.interactionType?.toLowerCase().replace(/\s+/g, "") || "";
  const isMilestone = normalized === "stagechange" || normalized === "dealstagechanged" || normalized === "dealcreated";

  const { Icon, diskBg, diskBorder, iconColor } = getInteractionDetails(item.interactionType, { isFuture, isCompleted, isMilestone });

  const subject = isSubjectType(item.interactionType) ? getSubject(item) : "";

  function stripTypePrefix(text: string): string {
    const colonIdx = text.indexOf(": ");
    return colonIdx !== -1 ? text.slice(colonIdx + 2).trim() : text;
  }

  const rawLabel = item.activityText || "";
  const summaryText = subject
    ? (typeof item.raw?.note === "string" && (item.raw.note as string).trim()
        ? (item.raw.note as string).trim()
        : stripTypePrefix(rawLabel) || rawLabel)
    : (stripTypePrefix(rawLabel) || rawLabel);

  const canMutate = !!item.activityId;
  const direction = getDirectionBadge(item.interactionType || "", raw, meta);

  // Derived meta shown after the actor name (e.g. "· Connected · 5 min", "· Outlook")
  const cardMeta: string[] = (() => {
    const out: string[] = [];
    const s = (v: unknown) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
    const pretty = (v: string) => v ? v.charAt(0).toUpperCase() + v.slice(1).toLowerCase().replace(/_/g, " ") : "";
    if (normalized === "call") {
      const outcome = pretty(s(meta.callOutcome) || s(meta.outcome) || s(raw.callOutcome) || s(raw.outcome));
      if (outcome) out.push(outcome);
      const durSec = Number(meta.callDurationSeconds ?? meta.duration ?? raw.callDurationSeconds ?? raw.duration ?? 0);
      if (durSec > 0) out.push(`${Math.round(durSec / 60)} min`);
    } else if (normalized === "dm" || normalized === "directmessage" || normalized === "message") {
      const channel = s(item.sourceLabel) || s(raw.channel);
      if (channel && !["user", "me", "you"].includes(channel.toLowerCase())) out.push(channel);
    } else if (normalized === "meeting") {
      const rawMeta = (raw.metadata && typeof raw.metadata === "object") ? raw.metadata as Record<string, unknown> : {};
      const att = meta.attendees ?? raw.attendees ?? rawMeta.attendees;
      const count = Array.isArray(att) ? att.length : (typeof att === "string" && att.trim() ? att.split(/[,;]/).filter(Boolean).length : 0);
      if (count > 0) out.push(`${count} attendee${count !== 1 ? "s" : ""}`);
      const outcome = pretty(s(meta.meetingOutcome) || s(meta.outcome) || s(rawMeta.outcome));
      if (outcome) out.push(outcome);
      const meetDurSec = Number(meta.meetingDurationSeconds ?? meta.duration ?? raw.meetingDurationSeconds ?? raw.duration ?? 0);
      let meetDurMin = Number(meta.meetingDurationMinutes ?? raw.meetingDurationMinutes ?? (meetDurSec > 0 ? Math.round(meetDurSec / 60) : 0));
      if (meetDurMin === 0) {
        const stStr = s(meta.startTime) || s(meta.meetingStartTime) || s(rawMeta.startTime);
        const etStr = s(meta.endTime) || s(rawMeta.endTime);
        if (stStr && etStr) {
          const diff = new Date(etStr).getTime() - new Date(stStr).getTime();
          if (!isNaN(diff) && diff > 0) meetDurMin = Math.round(diff / 60000);
        }
      }
      if (meetDurMin > 0) out.push(`${meetDurMin} min`);
    } else if (normalized === "email") {
      const dir = pretty(s(meta.emailDirection) || s(meta.direction) || s(raw.direction));
      if (dir) out.push(dir);
    }
    return out;
  })();

  return (
    <div
      className="relative flex gap-3 px-2"
      style={{ paddingTop: 0, paddingBottom: 0 }}
    >
      {/* 32px icon marker */}
      <div
        className="relative flex-shrink-0"
        style={{ width: 32, height: 32, marginTop: 6, zIndex: 1, borderRadius: "50%", background: "hsl(var(--background))" }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: diskBg,
            border: diskBorder,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxSizing: "border-box",
          }}
        >
          <Icon style={{ color: iconColor, fontSize: 16 }} />
        </div>

        {/* Direction badge — top-right */}
        {direction && <DirectionBadge direction={direction} />}

        {/* Provider badge — bottom-left */}
        {item.providerId && <ProviderBadge providerId={item.providerId} />}
      </div>

      {/* Detail card */}
      <div
        className={`flex-1 min-w-0 group cursor-pointer transition-colors`}
        style={{
          background: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          borderRadius: 8,
          padding: "10px 12px",
        }}
        onClick={() => onOpen?.(item, timestamp)}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.background = "hsl(var(--muted))";
          (e.currentTarget as HTMLDivElement).style.borderColor = "hsl(var(--muted-foreground))";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.background = "hsl(var(--card))";
          (e.currentTarget as HTMLDivElement).style.borderColor = "hsl(var(--border))";
        }}
      >
        {/* Row 1: title + [edit/delete on hover] + timestamp */}
        <div className="flex items-center justify-between gap-2">
          <span
            className={`truncate min-w-0 ${isCompleted ? "line-through opacity-70" : ""}`}
            style={{ font: "600 13px/18px var(--font-sans, sans-serif)", color: "hsl(var(--card-foreground))" }}
          >
            {subject || summaryText || getInteractionDetails(item.interactionType).label}
          </span>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {canMutate && (
              <div className="flex items-center gap-0.5">
                {onEdit && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                    title="Edit activity"
                    aria-label="Edit activity"
                    style={{ width: 16, height: 16, borderRadius: 3, display: "flex", alignItems: "center", justifyContent: "center", color: "hsl(var(--muted-foreground))", cursor: "pointer", background: "transparent" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "hsl(var(--muted))"; (e.currentTarget as HTMLButtonElement).style.color = "hsl(var(--card-foreground))"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "hsl(var(--muted-foreground))"; }}
                  >
                    <Edit20Regular style={{ width: 9, height: 9, display: "block" }} />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); onDelete(item); }}
                    title="Delete activity"
                    aria-label="Delete activity"
                    style={{ width: 16, height: 16, borderRadius: 3, display: "flex", alignItems: "center", justifyContent: "center", color: "hsl(var(--muted-foreground))", cursor: "pointer", background: "transparent" }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "color-mix(in oklab, #d13438 20%, hsl(var(--muted)))"; (e.currentTarget as HTMLButtonElement).style.color = "#d13438"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.background = "transparent"; (e.currentTarget as HTMLButtonElement).style.color = "hsl(var(--muted-foreground))"; }}
                  >
                    <Delete20Regular style={{ width: 9, height: 9, display: "block" }} />
                  </button>
                )}
              </div>
            )}
            <span className="whitespace-nowrap" style={{ font: "400 11px/16px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
              {formatRelativeTime(timestamp)}
            </span>
          </div>
        </div>

        {/* Row 2: summary */}
        {subject && summaryText && summaryText !== subject && (
          <div className="truncate mt-0.5" style={{ font: "400 12.5px/17px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
            {summaryText}
          </div>
        )}

        {/* Task due date / completed row */}
        {isTask && (dueDate || isCompleted) && (
          <div className="flex items-center gap-2 mt-1" style={{ font: "400 11px/15px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
            {dueDate && <span>Due {dueDate}</span>}
            {isCompleted && <span style={{ color: "#22c55e" }}>✓ Completed</span>}
          </div>
        )}

        {/* Actor chip row — avatar + name + meta (matches design) */}
        {(() => {
          const isGeneric = !item.sourceLabel || ["user", "me", "you"].includes(item.sourceLabel.trim().toLowerCase());
          const avatarUrl = typeof sessionStorage !== "undefined" ? sessionStorage.getItem("sl_user_avatar") : null;
          const userName = localStorage.getItem("userName") || localStorage.getItem("email") || "You";
          // For generic ("logged by me") → show current user; otherwise show the real source label
          const actorName = isGeneric ? userName : item.sourceLabel!;
          const showAvatar = isGeneric;
          return (
            <div className="flex items-center gap-1.5 mt-1.5 min-w-0">
              {showAvatar && (avatarUrl ? (
                <img src={avatarUrl} alt="" style={{ width: 15, height: 15, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
              ) : (
                <span style={{ width: 15, height: 15, borderRadius: "50%", background: "#44479120", color: "#444791", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 7, fontWeight: 700, flexShrink: 0 }}>
                  {userName.charAt(0).toUpperCase()}
                </span>
              ))}
              <span style={{ font: "400 11px/15px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", flexShrink: 0 }}>{actorName}</span>
              {cardMeta.length > 0 && (
                <span className="truncate" style={{ font: "400 11px/15px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))", minWidth: 0 }}>
                  · {cardMeta.join(" · ")}
                </span>
              )}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
