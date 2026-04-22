import { MeetingSummaryData } from "../hooks/useMeetingCache";

interface Props {
  data?: MeetingSummaryData;
}

function EmptyState({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground italic">{message}</p>;
}

export default function SummaryTabContent({ data }: Props) {
  const hasOverview = data?.overview && data.overview.trim().length > 0;
  const hasTopics = data?.topics_discussed && data.topics_discussed.length > 0;
  const hasSentiment = data?.sentiment_analysis?.details && data.sentiment_analysis.details.trim().length > 0;
  const hasPurpose =
    data?.meeting_purpose &&
    ((data.meeting_purpose.objective && data.meeting_purpose.objective.trim().length > 0) ||
      (data.meeting_purpose.type && data.meeting_purpose.type.trim().length > 0));

  const hasAnyContent = hasOverview || hasTopics || hasSentiment || hasPurpose;

  if (!hasAnyContent) {
    return <EmptyState message="No summary available" />;
  }

  return (
    <div className="space-y-6">
      {/* Overview */}
      {hasOverview && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Overview</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{data!.overview}</p>
        </div>
      )}

      {/* Meeting Purpose */}
      {hasPurpose && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Meeting Purpose</h3>
          <div className="space-y-1">
            {data!.meeting_purpose.type && (
              <p className="text-sm">
                <span className="font-medium">Type:</span>{" "}
                <span className="text-muted-foreground">{data!.meeting_purpose.type}</span>
              </p>
            )}
            {data!.meeting_purpose.objective && (
              <p className="text-sm">
                <span className="font-medium">Objective:</span>{" "}
                <span className="text-muted-foreground">{data!.meeting_purpose.objective}</span>
              </p>
            )}
          </div>
        </div>
      )}

      {/* Topics Discussed */}
      {hasTopics && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Topics Discussed</h3>
          <ul className="space-y-1.5">
            {data!.topics_discussed.map((topic, i) => (
              <li key={i} className="text-sm text-muted-foreground flex gap-2">
                <span className="mt-0.5 shrink-0">•</span>
                <span>{topic}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sentiment Analysis */}
      {hasSentiment && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Sentiment</h3>
          <p className="text-sm text-muted-foreground">{data!.sentiment_analysis.details}</p>
          {data!.sentiment_analysis.sentiment && (
            <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-muted font-medium capitalize">
              {data!.sentiment_analysis.sentiment}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
