import { useEffect } from "react";
import { AlertCircle, RefreshCw, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useMeetingCache, ExtendedMeetingModel } from "./hooks/useMeetingCache";
import PostMeetingSummaryHeader from "./PostMeetingSummaryHeader";
import PostMeetingSummaryTabs from "./PostMeetingSummaryTabs";
import { trackEvent } from "@/utils/tracking";

interface Props {
  meetingId: string;
  meeting: ExtendedMeetingModel | null | undefined;
}

function PostMeetingSummarySkeleton() {
  return (
    <div className="p-6 space-y-6">
      {/* Header skeleton */}
      <div className="space-y-3">
        <Skeleton className="h-7 w-2/3" />
        <div className="flex gap-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
        <div className="flex gap-3 pt-2">
          <Skeleton className="h-8 w-36 rounded-md" />
          <Skeleton className="h-8 w-36 rounded-md" />
        </div>
      </div>
      {/* Tabs skeleton */}
      <div className="space-y-4">
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-24 rounded-md" />
          <Skeleton className="h-9 w-28 rounded-md" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      </div>
    </div>
  );
}

export default function PostMeetingSummaryPage({ meetingId, meeting }: Props) {
  const { postMeetingSummary, refetchSummary } = useMeetingCache(meetingId, meeting ?? undefined);

  useEffect(() => {
    trackEvent({
      page: "PostMeetingSummary",
      element: "PageView",
      pageAction: "View",
      meetingId,
    });
  }, [meetingId]);

  if (postMeetingSummary.loading && !postMeetingSummary.data) {
    return <PostMeetingSummarySkeleton />;
  }

  if (postMeetingSummary.error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 gap-4 text-center">
        <AlertCircle className="w-10 h-10 text-destructive" />
        <div>
          <p className="font-medium text-sm">Unable to load summary</p>
          <p className="text-xs text-muted-foreground mt-1">Please try again</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refetchSummary}
          className="flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Retry
        </Button>
      </div>
    );
  }

  const summary = postMeetingSummary.data;

  if (!summary) {
    return null;
  }

  // Per-attendee access denied (FR-016)
  if (summary.isAccessDenied) {
    return (
      <div className="flex flex-col items-center justify-center p-8 gap-3 text-center">
        <AlertCircle className="w-10 h-10 text-muted-foreground" />
        <div>
          <p className="font-medium text-sm">Access Denied</p>
          <p className="text-xs text-muted-foreground mt-1">
            You do not have access to this meeting summary. Only attendees can view this page.
          </p>
        </div>
      </div>
    );
  }

  // Meeting still in progress
  if (summary.meetingStatus === "in_progress") {
    return (
      <div className="p-6">
        {/* Show available metadata even during in-progress state */}
        {meeting && (
          <PostMeetingSummaryHeader meeting={meeting} summary={summary} />
        )}
        <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
          <Clock className="w-10 h-10 text-muted-foreground" />
          <div>
            <p className="font-medium text-sm">Meeting in progress</p>
            <p className="text-xs text-muted-foreground mt-1">
              Your summary will be ready once the call ends
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Completed meeting — full summary page
  return (
    <div className="p-4 sm:p-6 w-full overflow-x-hidden">
      {meeting && (
        <PostMeetingSummaryHeader meeting={meeting} summary={summary} />
      )}
      <div className="mt-6">
        <PostMeetingSummaryTabs summaryData={summary.summaryData} meetingId={meetingId} />
      </div>
    </div>
  );
}
