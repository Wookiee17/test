import { MeetingSummaryData } from "../hooks/useMeetingCache";

interface Props {
  data?: MeetingSummaryData;
}

function EmptyState({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground italic">{message}</p>;
}

export default function HighlightsTabContent({ data }: Props) {
  const hasTakeaways = data?.key_takeaways && data.key_takeaways.length > 0;
  const hasDemoHighlights = data?.meeting_demo_highlights && data.meeting_demo_highlights.length > 0;
  const hasFeedback = data?.feedback && data.feedback.length > 0;

  const hasAnyContent = hasTakeaways || hasDemoHighlights || hasFeedback;

  if (!hasAnyContent) {
    return <EmptyState message="No highlights available" />;
  }

  return (
    <div className="space-y-6">
      {/* Key Takeaways */}
      {hasTakeaways && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Key Takeaways</h3>
          <ul className="space-y-1.5">
            {data!.key_takeaways.map((item, i) => (
              <li key={i} className="text-sm text-muted-foreground flex gap-2">
                <span className="mt-0.5 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Demo Highlights */}
      {hasDemoHighlights && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Demo Highlights</h3>
          <ul className="space-y-1.5">
            {data!.meeting_demo_highlights.map((item, i) => (
              <li key={i} className="text-sm text-muted-foreground flex gap-2">
                <span className="mt-0.5 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Feedback */}
      {hasFeedback && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Feedback</h3>
          <ul className="space-y-1.5">
            {data!.feedback.map((item, i) => (
              <li key={i} className="text-sm text-muted-foreground flex gap-2">
                <span className="mt-0.5 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
