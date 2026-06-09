import { useState, useRef, useLayoutEffect } from "react";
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
} from "@fluentui/react-icons";
import { formatDistanceToNow } from "date-fns";
import type { InteractionPayload } from "./types";
// import { TranslateIcon } from "@/components/common/TranslateIcon";

interface TimelineInteractionItemProps {
  item: InteractionPayload;
  timestamp: string;
  onEdit?: (item: InteractionPayload) => void;
  onDelete?: (item: InteractionPayload) => void;
}

// SAL-596: only DM-style interactions support inline full-text expansion.
export function isExpandableDmType(type: string | undefined): boolean {
  const normalized = (type || "").toLowerCase().replace(/\s+/g, "");
  return normalized === "dm" || normalized === "directmessage" || normalized === "message";
}

function getInteractionDetails(type: string): { Icon: React.ComponentType<{ style?: React.CSSProperties; className?: string }>; color: string; label: string } {
  const normalized = type.toLowerCase().replace(/\s+/g, "");
  switch (normalized) {
    case "email":
      return { Icon: Mail20Regular, color: "#EF4444", label: "Email" };
    case "videonote":
    case "video":
      return { Icon: Video20Regular, color: "#F59E0B", label: "Video Note" };
    case "voicenote":
    case "voicemessage":
    case "voice":
      return { Icon: Mic20Regular, color: "#10B981", label: "Voice Note" };
    case "meeting":
      return { Icon: CalendarLtr20Regular, color: "#8B5CF6", label: "Meeting" };
    case "dm":
    case "directmessage":
    case "message":
      return { Icon: Chat20Regular, color: "#444791", label: "DM" };
    case "call":
      return { Icon: Call20Regular, color: "#EC4899", label: "Call" };
    case "note":
      return { Icon: Note20Regular, color: "#0EA5E9", label: "Note" };
    case "task":
      return { Icon: TaskListSquareLtr20Regular, color: "#22C55E", label: "Task" };
    default:
      return { Icon: Chat20Regular, color: "#6B7280", label: type || "Activity" };
  }
}

function formatRelativeTime(timestamp: string): string {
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

function getSubject(item: InteractionPayload): string {
  const actMeta = ((item.activity?.metadata) || {}) as Record<string, unknown>;
  const raw = (item.raw || {}) as Record<string, unknown>;
  const rawMeta = ((raw.metadata) || {}) as Record<string, unknown>;
  for (const v of [item.activity?.subject, actMeta.subject, raw.subject, rawMeta.subject]) {
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return '';
}

function isSubjectType(type: string): boolean {
  const n = (type || '').toLowerCase().replace(/\s+/g, '');
  return n === 'email' || n === 'dm' || n === 'directmessage' || n === 'message' || n === 'meeting';
}

export default function TimelineInteractionItem({ item, timestamp, onEdit, onDelete }: TimelineInteractionItemProps) {
  const { Icon, color, label } = getInteractionDetails(item.interactionType);
  // Strip "TypeName: " / "TypeName sent: " prefix — show only the user-written content.
  function stripTypePrefix(text: string): string {
    const colonIdx = text.indexOf(': ');
    return colonIdx !== -1 ? text.slice(colonIdx + 2).trim() : text;
  }
  const rawText = item.activityText || label;
  const originalText = stripTypePrefix(rawText) || rawText;
  const [displayText] = useState(originalText);

  const subject = isSubjectType(item.interactionType) ? getSubject(item) : '';

  // SAL-596: inline expand/collapse for DM full text (no fetch — text is already
  // in the payload). Toggle shows only when the text overflows the 2-line clamp.
  const isDm = isExpandableDmType(item.interactionType);
  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  useLayoutEffect(() => {
    const el = textRef.current;
    if (!el || !isDm || expanded) return;
    // While clamped, an overflowing element's scrollHeight exceeds its clientHeight.
    setIsOverflowing(el.scrollHeight > el.clientHeight + 1);
  }, [displayText, isDm, expanded]);

  const showToggle = isDm && (isOverflowing || expanded);

  const canMutate = !!(item.isManual && item.activityId);

  // Task-specific fields (from the pre-fill record when present).
  const isTask = item.interactionType?.toLowerCase().replace(/\s+/g, "") === "task";
  const meta = (item.activity?.metadata || {}) as Record<string, unknown>;
  const raw = (item.raw || {}) as Record<string, unknown>;
  const dueDate = isTask ? formatDueDate(meta.dueDate ?? raw.dueDate ?? raw.due_date) : null;
  const isCompleted = isTask && (meta.isCompleted === true || raw.isCompleted === true || raw.is_completed === true);

  return (
    <div className="group flex items-start gap-3 px-3 py-2 text-sm">
      <div
        className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-teams"
        style={{ boxShadow: `0 0 0 1.5px ${color}60` }}
      >
        <Icon style={{ color, fontSize: 14 }} />
        {item.providerId ? (
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-background border border-border flex items-center justify-center overflow-hidden">
            <img
              src={`https://wcst01.blob.core.windows.net/provider/${item.providerId}.png`}
              alt="provider"
              className="w-3 h-3 object-contain"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        ) : item.sourceLabel?.toLowerCase() === "dm" ? (
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-background border border-border flex items-center justify-center overflow-hidden">
            <Chat20Regular style={{ color: "#444791", fontSize: 10 }} />
          </div>
        ) : null}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-1">
          {subject ? (
            <div className="flex flex-col gap-0.5 min-w-0 flex-1">
              <p className={`text-teams-foreground text-sm font-medium leading-snug break-words line-clamp-1 ${isCompleted ? "line-through opacity-70" : ""}`}>
                {subject}
              </p>
              {typeof item.raw?.note === 'string' && (item.raw.note as string).trim() && (
                <p
                  ref={textRef}
                  className={`text-teams-foreground-muted text-xs leading-snug break-words ${expanded ? "whitespace-pre-wrap" : "line-clamp-2"}`}
                >
                  {(item.raw.note as string).trim()}
                </p>
              )}
            </div>
          ) : (
            <p
              ref={textRef}
              className={`text-teams-foreground text-sm leading-snug break-words ${expanded ? "whitespace-pre-wrap" : "line-clamp-2"} ${isCompleted ? "line-through opacity-70" : ""}`}
            >
              {displayText}
            </p>
          )}
        </div>
        {showToggle && (
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            aria-expanded={expanded}
            className="mt-0.5 text-xs font-medium text-teams-primary hover:underline"
          >
            {expanded ? "Show less" : "Show more"}
          </button>
        )}
        {isTask && (dueDate || isCompleted) && (
          <div className="flex items-center gap-2 mt-0.5 text-xs text-teams-foreground-muted">
            {dueDate && <span>Due {dueDate}</span>}
            {isCompleted && <span className="text-green-600">✓ Completed</span>}
          </div>
        )}
        <div className="flex items-center justify-between gap-2 mt-0.5">
          {item.sourceLabel && (
            <span className="text-teams-foreground-muted text-xs">{item.sourceLabel}</span>
          )}
          <span className="text-xs text-teams-foreground-muted whitespace-nowrap ml-auto">
            {formatRelativeTime(timestamp)}
          </span>
        </div>
      </div>

      {/* SAL-600: edit/delete affordances — only for rep-logged (mutable) activities */}
      {canMutate && (
        <div className="flex items-center gap-1 flex-shrink-0">
          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(item)}
              title="Edit activity"
              aria-label="Edit activity"
              className="w-6 h-6 rounded flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover text-foreground"
            >
              <Edit20Regular style={{ fontSize: 14 }} />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(item)}
              title="Delete activity"
              aria-label="Delete activity"
              className="w-6 h-6 rounded flex items-center justify-center bg-teams-hover hover:bg-red-500 text-foreground hover:text-white"
            >
              <Delete20Regular style={{ fontSize: 14 }} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
