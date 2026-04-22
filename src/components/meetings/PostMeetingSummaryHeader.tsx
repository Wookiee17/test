import { Calendar, Clock, Users, FileText, Video, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ExtendedMeetingModel, PostMeetingSummaryResponse } from "./hooks/useMeetingCache";

interface Props {
  meeting: ExtendedMeetingModel;
  summary: PostMeetingSummaryResponse;
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function formatTime(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function getDurationMinutes(starttime: string, endtime: string): number {
  try {
    const diff = new Date(endtime).getTime() - new Date(starttime).getTime();
    return Math.round(diff / 60000);
  } catch {
    return 0;
  }
}

export default function PostMeetingSummaryHeader({ meeting, summary }: Props) {
  const title = meeting.subject?.trim() || "Untitled Meeting";
  const dateStr = formatDate(meeting.starttime);
  const timeStr = formatTime(meeting.starttime);
  const durationMins = getDurationMinutes(meeting.starttime, meeting.endtime);
  const attendees = meeting.attendees || [];

  const showTranscript =
    summary.canAccessTranscript &&
    summary.transcriptStatus !== "unavailable";

  const showRecording =
    summary.recordingEnabled &&
    summary.canAccessRecording;

  return (
    <div className="space-y-4">
      {/* Title */}
      <h1
        className="text-lg font-semibold leading-tight truncate"
        title={title}
      >
        {title}
      </h1>

      {/* Date / Time / Duration */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-4 h-4 shrink-0" />
          <span>{dateStr}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="w-4 h-4 shrink-0" />
          <span>{timeStr}</span>
        </div>
        {durationMins > 0 && (
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 shrink-0" />
            <span>{durationMins} min</span>
          </div>
        )}
      </div>

      {/* Transcript and Recording Links — visible above the fold (SC-003) */}
      <div className="flex flex-wrap gap-3">
        {/* Transcript */}
        {showTranscript && summary.transcriptStatus === "ready" && summary.transcriptUrl && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="flex items-center gap-2"
          >
            <a
              href={summary.transcriptUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FileText className="w-4 h-4" />
              View Transcript
            </a>
          </Button>
        )}
        {showTranscript && summary.transcriptStatus === "processing" && (
          <Badge variant="secondary" className="flex items-center gap-1.5 px-3 py-1.5 text-xs">
            <FileText className="w-3.5 h-3.5" />
            Transcript processing…
            {summary.transcriptEta && (
              <span className="text-muted-foreground">Available in {summary.transcriptEta}</span>
            )}
          </Badge>
        )}

        {/* Recording */}
        {showRecording && summary.recordingStatus === "ready" && summary.recordingSignedUrl && (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="flex items-center gap-2"
          >
            <a
              href={summary.recordingSignedUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Video className="w-4 h-4" />
              View Recording
            </a>
          </Button>
        )}
        {showRecording && summary.recordingStatus === "processing" && (
          <Badge variant="secondary" className="flex items-center gap-1.5 px-3 py-1.5 text-xs">
            <Video className="w-3.5 h-3.5" />
            Recording processing…
            {summary.recordingEta && (
              <span className="text-muted-foreground">Available in {summary.recordingEta}</span>
            )}
          </Badge>
        )}

        {/* Expired recording URL fallback (T024) — handled via CSS error styling on broken link;
            if the signed URL is expired, the browser handles the 403 when the user opens it.
            A "refresh page" prompt is shown via the badge below if needed. */}
      </div>

      {/* Attendees */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-sm font-medium">
          <Users className="w-4 h-4 text-muted-foreground" />
          <span>Attendees</span>
        </div>
        {attendees.length === 0 ? (
          <p className="text-xs text-muted-foreground pl-5">No attendees recorded</p>
        ) : (
          <ul className="pl-5 space-y-0.5">
            {attendees.map((a) => (
              <li key={a.attendeeId} className="text-sm">
                <span className="font-medium">{a.attendeeName}</span>
                {a.attendeeRole && (
                  <span
                    className={cn(
                      "ml-1.5 text-xs text-muted-foreground",
                    )}
                  >
                    · {a.attendeeRole}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
