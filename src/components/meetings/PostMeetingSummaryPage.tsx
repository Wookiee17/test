import { AlertCircle, Clock3, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { usePostMeetingSummaryData } from "./hooks/usePostMeetingSummaryData";
import { PostMeetingSummaryHeader } from "./PostMeetingSummaryHeader";
import { PostMeetingSummaryTabs } from "./PostMeetingSummaryTabs";
import type { MeetingAttendee } from "./MeetingMediaCard";

interface PostMeetingSummaryPageProps {
  meetingId: string | undefined;
  meetingTitle?: string;
  meetingStartTime?: string;
  meetingEndTime?: string;
  attendees?: MeetingAttendee[];
}

export function PostMeetingSummaryPage({
  meetingId,
  meetingTitle,
  meetingStartTime,
  meetingEndTime,
  attendees,
}: PostMeetingSummaryPageProps) {
  const {
    transcriptStatus,
    transcriptLoading,
    mediaData,
    mediaLoading,
    summaryData,
    summaryStatus,
    summaryLoading,
  } = usePostMeetingSummaryData(meetingId);

  if (transcriptLoading) {
    return (
      <div className="w-full bg-card rounded-lg border border-input p-4 space-y-3">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-3 w-32" />
        <div className="space-y-2 pt-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
        </div>
        <div className="flex gap-4 pt-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-8 flex-1 rounded-md" />
          ))}
        </div>
      </div>
    );
  }

  if (transcriptStatus === "unavailable") {
    return (
      <div className="w-full bg-card rounded-lg border border-input p-6 flex flex-col items-center gap-3 text-muted-foreground">
        <AlertCircle className="w-8 h-8" />
        <p className="text-sm font-medium">Transcript unavailable</p>
        <p className="text-xs text-center max-w-xs">
          The meeting transcript could not be loaded. This may be a temporary issue — please try again later.
        </p>
      </div>
    );
  }

  if (transcriptStatus === "processing") {
    return (
      <div className="w-full bg-card rounded-lg border border-input p-6 flex flex-col items-center gap-3 text-muted-foreground">
        <div className="flex items-center gap-2">
          <Clock3 className="w-6 h-6" />
          <Loader2 className="w-4 h-4 animate-spin" />
        </div>
        <p className="text-sm font-medium">Transcript is being processed</p>
        <p className="text-xs text-center max-w-xs">
          The AI summary will be available once the transcript has finished processing. Refresh the page to check for updates.
        </p>
      </div>
    );
  }

  // transcriptStatus === "ready" — show full page
  return (
    <div className="w-full bg-card rounded-lg border border-input p-4">
      <PostMeetingSummaryHeader
        meetingTitle={meetingTitle}
        meetingStartTime={meetingStartTime}
        meetingEndTime={meetingEndTime}
        attendees={attendees}
        transcriptStatus={transcriptStatus}
        mediaData={mediaData}
        mediaLoading={mediaLoading}
      />
      <PostMeetingSummaryTabs
        meetingId={meetingId}
        summaryData={summaryData}
        summaryLoading={summaryLoading}
        summaryStatus={summaryStatus}
        meetingSubject={meetingTitle}
      />
    </div>
  );
}
