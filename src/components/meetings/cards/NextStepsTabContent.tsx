import { MeetingSummaryData } from "../hooks/useMeetingCache";

interface Props {
  data?: MeetingSummaryData;
}

function EmptyState({ message }: { message: string }) {
  return <p className="text-sm text-muted-foreground italic">{message}</p>;
}

export default function NextStepsTabContent({ data }: Props) {
  const nextStepsEntries = data?.next_steps ? Object.entries(data.next_steps) : [];
  const hasNextSteps = nextStepsEntries.length > 0;
  const hasActionItems = data?.action_item && data.action_item.length > 0;
  const hasUnanswered = data?.unanswered_questions && data.unanswered_questions.length > 0;

  const hasAnyContent = hasNextSteps || hasActionItems || hasUnanswered;

  if (!hasAnyContent) {
    return <EmptyState message="No next steps recorded" />;
  }

  return (
    <div className="space-y-6">
      {/* Next Steps */}
      {hasNextSteps && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Next Steps</h3>
          <ul className="space-y-1.5">
            {nextStepsEntries.map(([key, value], i) => (
              <li key={i} className="text-sm text-muted-foreground flex gap-2">
                <span className="mt-0.5 shrink-0">•</span>
                <span>
                  {key && <span className="font-medium text-foreground">{key}: </span>}
                  {value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Items */}
      {hasActionItems && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Action Items</h3>
          <ul className="space-y-2">
            {data!.action_item.map((item, i) => (
              <li key={i} className="text-sm">
                <span className="font-medium">{item.task}</span>
                {item.sentence && (
                  <p className="text-muted-foreground mt-0.5 text-xs">{item.sentence}</p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Unanswered Questions */}
      {hasUnanswered && (
        <div>
          <h3 className="text-sm font-semibold mb-2">Unanswered Questions</h3>
          <ul className="space-y-1.5">
            {data!.unanswered_questions.map((q, i) => (
              <li key={i} className="text-sm text-muted-foreground flex gap-2">
                <span className="mt-0.5 shrink-0">?</span>
                <span>{q}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
