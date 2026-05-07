import { Calendar, Users, Video, MapPin } from "lucide-react";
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
  const truncatedSubject =
    meeting.subject.length > 60 ? meeting.subject.slice(0, 60) + "…" : meeting.subject;

  return (
    <button
      type="button"
      onClick={() => onOpen(meeting.raw)}
      className="w-full flex items-start gap-3 px-3 py-2 text-left hover:bg-muted/50 transition-colors rounded cursor-pointer group"
    >
      {/* Icon */}
      <div className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-teams"
        style={{ boxShadow: "0 0 0 1.5px rgb(168 85 247 / 0.4)" }}>
        <Calendar className="w-3.5 h-3.5 text-purple-500" />
        {!!meeting.providerId && (
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-background border border-border flex items-center justify-center overflow-hidden">
            <img
              src={`https://wcst01.blob.core.windows.net/provider/${meeting.providerId}.png`}
              alt="provider"
              className="w-3 h-3 object-contain"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Subject */}
          <span className="text-sm text-teams-foreground font-medium truncate flex-1">
            {truncatedSubject}
          </span>

          {/* Online badge */}
          {meeting.isOnline && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-600 flex-shrink-0">
              <Video className="w-2.5 h-2.5" />
              Online
            </span>
          )}
        </div>

        {/* Date + attendees row */}
        <div className="flex items-center gap-3 mt-0.5">
          <span className="text-xs text-teams-foreground-muted">
            {formatMeetingDate(meeting.start)}
          </span>
          <span className="inline-flex items-center gap-0.5 text-xs text-teams-foreground-muted">
            <Users className="w-3 h-3" />
            {meeting.attendeeCount}
          </span>
          {meeting.location && !meeting.isOnline && (
            <span className="inline-flex items-center gap-0.5 text-xs text-teams-foreground-muted truncate">
              <MapPin className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{meeting.location}</span>
            </span>
          )}
        </div>
      </div>

      {/* Relative time */}
      <span className="text-xs text-teams-foreground-muted flex-shrink-0 whitespace-nowrap mt-0.5">
        {formatRelativeTime(meeting.start)}
      </span>
    </button>
  );
}
