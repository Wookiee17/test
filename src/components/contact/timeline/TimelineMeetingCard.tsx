import { Calendar, Users } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import type { MeetingPayload, RawMeeting } from "./types";

interface TimelineMeetingCardProps {
  meeting: MeetingPayload;
  onOpen: (raw: RawMeeting) => void;
}

function formatMeetingDate(start: string): string {
  try {
    return format(new Date(start), "MMM d, yyyy · h:mm a");
  } catch {
    return start;
  }
}

function formatRelativeTime(timestamp: string): string {
  try {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
      .replace(/^about /, "")
      .replace("less than a minute ago", "just now");
  } catch {
    return "";
  }
}

export default function TimelineMeetingCard({ meeting, onOpen }: TimelineMeetingCardProps) {
  return (
    <div className="relative flex gap-3 px-2">
      {/* 32px icon marker */}
      <div className="relative flex-shrink-0" style={{ width: 32, height: 32, marginTop: 6, zIndex: 1, borderRadius: "50%", background: "hsl(var(--background))" }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "hsl(var(--muted))",
            border: "1px solid hsl(var(--border))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxSizing: "border-box",
          }}
        >
          <Calendar style={{ width: 16, height: 16, color: "hsl(var(--muted-foreground))" }} />
        </div>

        {/* Provider badge — bottom-left */}
        {meeting.providerId && (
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
              src={`https://wcst01.blob.core.windows.net/provider/${meeting.providerId}.png`}
              alt="provider"
              style={{ width: 11, height: 11, objectFit: "contain" }}
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        )}
      </div>

      {/* Detail card */}
      <button
        type="button"
        onClick={() => onOpen(meeting.raw)}
        className="flex-1 min-w-0 text-left transition-colors"
        style={{
          background: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          borderRadius: 8,
          padding: "10px 12px",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = "hsl(var(--muted))";
          (e.currentTarget as HTMLButtonElement).style.borderColor = "hsl(var(--muted-foreground))";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = "hsl(var(--card))";
          (e.currentTarget as HTMLButtonElement).style.borderColor = "hsl(var(--border))";
        }}
      >
        {/* Row 1: subject + relative time */}
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate" style={{ font: "600 13px/18px var(--font-sans, sans-serif)", color: "hsl(var(--card-foreground))", minWidth: 0 }}>
            {meeting.subject || "(no subject)"}
          </span>
          <span className="flex-shrink-0 whitespace-nowrap" style={{ font: "400 11px/16px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
            {formatRelativeTime(meeting.start)}
          </span>
        </div>

        {/* Row 2: date + attendee count */}
        <div className="flex items-center gap-3 mt-0.5">
          <span className="truncate" style={{ font: "400 12.5px/17px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
            {formatMeetingDate(meeting.start)}
          </span>
          <span className="flex items-center gap-1 flex-shrink-0" style={{ font: "400 11px/15px var(--font-sans, sans-serif)", color: "hsl(var(--muted-foreground))" }}>
            <Users style={{ width: 11, height: 11 }} />
            {meeting.attendeeCount}
          </span>
        </div>
      </button>
    </div>
  );
}
