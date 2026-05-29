import { AlertCircle, Loader2, MessageCircle, Star } from "lucide-react";
import type { MeetingMediaStatus, MeetingSummaryData } from "@/types/index";

interface HighlightsTabContentProps {
  data: MeetingSummaryData | null;
  loading: boolean;
  status: MeetingMediaStatus;
}

export function HighlightsTabContent({ data, loading, status }: HighlightsTabContentProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-teams-icon-DEFAULT" />
        <span className="ml-3 text-sm text-muted-foreground">Loading highlights…</span>
      </div>
    );
  }

  if (status === "unavailable") {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground">
        <AlertCircle className="w-6 h-6" />
        <p className="text-sm">Highlights unavailable for this meeting.</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground">
        <Loader2 className="w-6 h-6" />
        <p className="text-sm">Highlights are being generated…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 py-2">
      {/* Key Takeaways */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Star className="w-4 h-4 text-teams-icon-DEFAULT" />
          <h3 className="text-sm font-medium">Key Takeaways</h3>
        </div>
        <ul className="pl-6 space-y-1">
          {data.key_takeaways?.length > 0 ? (
            data.key_takeaways.map((t, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-teams-icon-DEFAULT">•</span>
                <span>{t}</span>
              </li>
            ))
          ) : (
            <li className="text-sm text-muted-foreground">No key takeaways recorded.</li>
          )}
        </ul>
      </div>

      {/* Demo Highlights */}
      {data.meeting_demo_highlights?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Star className="w-4 h-4 text-teams-icon-DEFAULT" />
            <h3 className="text-sm font-medium">Demo Highlights</h3>
          </div>
          <ul className="pl-6 space-y-1">
            {data.meeting_demo_highlights.map((h, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-teams-icon-DEFAULT">•</span>
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Feedback */}
      {data.feedback?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <MessageCircle className="w-4 h-4 text-teams-icon-DEFAULT" />
            <h3 className="text-sm font-medium">Feedback</h3>
          </div>
          <ul className="pl-6 space-y-1">
            {data.feedback.map((f, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-teams-icon-DEFAULT">•</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
