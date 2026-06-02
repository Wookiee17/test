import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePostMeetingSummaryData } from "./hooks/usePostMeetingSummaryData";
import { PostMeetingSummaryHeader } from "./PostMeetingSummaryHeader";
import { PostMeetingSummaryTabs } from "./PostMeetingSummaryTabs";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Clock3, Loader2 } from "lucide-react";
import type { MeetingAttendee } from "./MeetingMediaCard";

const HASH = "#summary";

interface PostMeetingSummaryModalProps {
  meetingId: string | undefined;
  meetingTitle?: string;
  meetingStartTime?: string;
  meetingEndTime?: string;
  attendees?: MeetingAttendee[];
}

export function PostMeetingSummaryModal({
  meetingId,
  meetingTitle,
  meetingStartTime,
  meetingEndTime,
  attendees,
}: PostMeetingSummaryModalProps) {
  const location = useLocation();
  const navigate = useNavigate();

  // Auto-open when URL contains #summary
  const [open, setOpen] = useState(location.hash === HASH);

  useEffect(() => {
    if (location.hash === HASH) setOpen(true);
  }, [location.hash]);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next && location.hash === HASH) {
      // Remove hash from URL without pushing a new history entry
      navigate({ hash: "" }, { replace: true });
    }
  };

  const {
    transcriptStatus,
    transcriptLoading,
    mediaData,
    mediaLoading,
    summaryData,
    summaryStatus,
    summaryLoading,
  } = usePostMeetingSummaryData(open ? meetingId : undefined);

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => {
          setOpen(true);
          navigate({ hash: HASH }, { replace: true });
        }}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT hover:bg-teams-icon-DEFAULT/20 transition-colors"
      >
        <Sparkles className="w-3.5 h-3.5" />
        AI Summary
      </button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-3xl w-full max-h-[85vh] flex flex-col gap-0 p-0 overflow-hidden">
          <DialogHeader className="px-5 pt-5 pb-3 shrink-0 border-b border-input">
            <DialogTitle className="text-base font-semibold">
              {meetingTitle || "Meeting Summary"}
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
            {transcriptLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-32" />
                <div className="flex gap-3 mt-4">
                  {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8 flex-1 rounded-md" />
                  ))}
                </div>
                <Skeleton className="h-3 w-full mt-4" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            ) : transcriptStatus === "unavailable" ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
                <AlertCircle className="w-8 h-8" />
                <p className="text-sm font-medium">Transcript unavailable</p>
                <p className="text-xs text-center max-w-xs">
                  The meeting transcript could not be loaded. Please try again later.
                </p>
              </div>
            ) : transcriptStatus === "processing" ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Clock3 className="w-6 h-6" />
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
                <p className="text-sm font-medium">Transcript is being processed</p>
                <p className="text-xs text-center max-w-xs">
                  The AI summary will appear once the transcript finishes processing.
                </p>
              </div>
            ) : (
              <>
                <PostMeetingSummaryHeader
                  meetingTitle={undefined}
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
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
