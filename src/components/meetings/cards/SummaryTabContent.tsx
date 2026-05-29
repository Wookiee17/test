import {
  AlertCircle,
  FileText,
  HelpCircle,
  MessageSquare,
  Target,
  ThumbsUp,
} from "lucide-react";
import { Loader2 } from "lucide-react";
import type { MeetingMediaStatus, MeetingSummaryData } from "@/types/index";
import { SignalsTabContent } from "./SignalsTabContent";

interface SummaryTabContentProps {
  data: MeetingSummaryData | null;
  loading: boolean;
  status: MeetingMediaStatus;
  meetingSubject?: string;
  meetingId: string | undefined;
  currentUserId: string | undefined;
}

export function SummaryTabContent({
  data,
  loading,
  status,
  meetingSubject,
  meetingId,
  currentUserId,
}: SummaryTabContentProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-teams-icon-DEFAULT" />
        <span className="ml-3 text-sm text-muted-foreground">Loading summary…</span>
      </div>
    );
  }

  if (status === "unavailable") {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground">
        <AlertCircle className="w-6 h-6" />
        <p className="text-sm">Summary unavailable for this meeting.</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground">
        <Loader2 className="w-6 h-6" />
        <p className="text-sm">Summary is being generated…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-2">
      {/* Overview */}
      {(data.overview_points?.length > 0 || data.overview) && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-4 h-4 text-teams-icon-DEFAULT" />
            <h3 className="text-sm font-medium">Meeting Overview</h3>
          </div>
          <div className="pl-6 bg-muted/50 p-3 rounded-md">
            {data.overview_points?.length > 0 ? (
              <ul className="space-y-1">
                {data.overview_points.map((point, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                    <span className="text-teams-icon-DEFAULT">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">{data.overview}</p>
            )}
          </div>
        </div>
      )}

      {/* Meeting Purpose */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-4 h-4 text-teams-icon-DEFAULT" />
          <h3 className="text-sm font-medium">Meeting Purpose</h3>
        </div>
        <div className="pl-6 space-y-2">
          {data.meeting_purpose?.type && (
            <span className="text-xs bg-teams-icon-DEFAULT/10 text-teams-icon-DEFAULT px-2 py-0.5 rounded-full">
              {data.meeting_purpose.type}
            </span>
          )}
          <p className="text-sm text-muted-foreground">
            {data.meeting_purpose?.objective || `Discussion related to ${meetingSubject || "the meeting"}`}
          </p>
        </div>
      </div>

      {/* Topics Discussed */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <MessageSquare className="w-4 h-4 text-teams-icon-DEFAULT" />
          <h3 className="text-sm font-medium">Topics Discussed</h3>
        </div>
        <ul className="pl-6 space-y-1">
          {data.topics_discussed?.length > 0 ? (
            data.topics_discussed.map((topic, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-teams-icon-DEFAULT">•</span>
                <span>{topic}</span>
              </li>
            ))
          ) : (
            <li className="text-sm text-muted-foreground">No topics recorded.</li>
          )}
        </ul>
      </div>

      {/* Sentiment */}
      {data.sentiment_analysis?.sentiment && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <ThumbsUp className="w-4 h-4 text-teams-icon-DEFAULT" />
            <h3 className="text-sm font-medium">Sentiment</h3>
          </div>
          <div className="pl-6 space-y-1">
            <span className="text-xs bg-muted px-2 py-0.5 rounded-full">
              {data.sentiment_analysis.sentiment}
            </span>
            {data.sentiment_analysis.details && (
              <p className="text-sm text-muted-foreground mt-1">{data.sentiment_analysis.details}</p>
            )}
          </div>
        </div>
      )}

      {/* Attendee Reactions */}
      {(data.attendee_initial_reaction?.liked_most?.length > 0 ||
        data.attendee_initial_reaction?.concerns?.length > 0) && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
            <h3 className="text-sm font-medium">Attendee Reactions</h3>
          </div>
          <div className="pl-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.attendee_initial_reaction?.liked_most?.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-1">Liked Most</h4>
                <ul className="space-y-1">
                  {data.attendee_initial_reaction.liked_most.map((item, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-green-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {data.attendee_initial_reaction?.concerns?.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-1">Concerns</h4>
                <ul className="space-y-1">
                  {data.attendee_initial_reaction.concerns.map((item, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-amber-500">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Signals (competitor mentions & objections) — above Unanswered Questions */}
      <div>
        <SignalsTabContent
          callId={meetingId}
          currentUserId={currentUserId}
          meetingInProgress={false}
        />
      </div>

      {/* Unanswered Questions */}
      {data.unanswered_questions?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <HelpCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
            <h3 className="text-sm font-medium">Unanswered Questions</h3>
          </div>
          <ul className="pl-6 space-y-1">
            {data.unanswered_questions.map((q, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-teams-icon-DEFAULT">•</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
