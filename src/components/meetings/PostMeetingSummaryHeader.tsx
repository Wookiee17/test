import { Calendar, ExternalLink, FileText, Users, Video } from "lucide-react";
import type { MeetingMediaData, MeetingMediaStatus } from "@/types/index";
import type { MeetingAttendee } from "./MeetingMediaCard";

interface PostMeetingSummaryHeaderProps {
  meetingTitle?: string;
  meetingStartTime?: string;
  meetingEndTime?: string;
  attendees?: MeetingAttendee[];
  transcriptStatus: MeetingMediaStatus;
  mediaData: MeetingMediaData | null;
  mediaLoading: boolean;
}

export function PostMeetingSummaryHeader({
  meetingTitle,
  meetingStartTime,
  meetingEndTime,
  attendees,
  transcriptStatus,
  mediaData,
  mediaLoading,
}: PostMeetingSummaryHeaderProps) {
  const dateLabel = (() => {
    if (!meetingStartTime) return null;
    const start = new Date(meetingStartTime);
    const end = meetingEndTime ? new Date(meetingEndTime) : null;
    const dateStr = start.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const startTime = start.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const endTime = end?.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return endTime ? `${dateStr} · ${startTime} – ${endTime}` : `${dateStr} · ${startTime}`;
  })();

  const transcriptUrl = transcriptStatus === "ready" && mediaData?.transcript?.url
    ? mediaData.transcript.url
    : null;

  const recordingUrl = mediaData?.recording?.status === "ready" && mediaData?.recording?.url
    ? mediaData.recording.url
    : null;

  return (
    <div className="border-b border-input pb-3 mb-4">
      {meetingTitle && (
        <h2 className="text-base font-semibold text-foreground mb-1">{meetingTitle}</h2>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {dateLabel && (
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {dateLabel}
          </span>
        )}
        {attendees && attendees.length > 0 && (
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {attendees.length} attendee{attendees.length !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {!mediaLoading && (transcriptUrl || recordingUrl) && (
        <div className="flex items-center gap-3 mt-2">
          {transcriptUrl && (
            <a
              href={transcriptUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-teams-icon-DEFAULT hover:underline"
            >
              <FileText className="w-3.5 h-3.5" />
              View Transcript
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          )}
          {recordingUrl && (
            <a
              href={recordingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-teams-icon-DEFAULT hover:underline"
            >
              <Video className="w-3.5 h-3.5" />
              View Recording
              <ExternalLink className="w-3 h-3 opacity-60" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}
