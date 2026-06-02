import { AlertCircle, HelpCircle, ListChecks, Loader2 } from "lucide-react";
import type { MeetingMediaStatus, MeetingSummaryData } from "@/types/index";

interface NextStepsTabContentProps {
  data: MeetingSummaryData | null;
  loading: boolean;
  status: MeetingMediaStatus;
}

export function NextStepsTabContent({ data, loading, status }: NextStepsTabContentProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-teams-icon-DEFAULT" />
        <span className="ml-3 text-sm text-muted-foreground">Loading next steps…</span>
      </div>
    );
  }

  if (status === "unavailable") {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground">
        <AlertCircle className="w-6 h-6" />
        <p className="text-sm">Next steps unavailable for this meeting.</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground">
        <Loader2 className="w-6 h-6" />
        <p className="text-sm">Next steps are being generated…</p>
      </div>
    );
  }

  const myActions = data.next_steps?.my_actions ?? [];
  const customerActions = data.next_steps?.customer_actions ?? [];
  const unknownActions = data.next_steps?.unknown_actions ?? [];

  return (
    <div className="space-y-4 py-2">
      {/* Next Steps */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />
          <h3 className="text-sm font-medium">Next Steps</h3>
        </div>
        {(myActions.length > 0 || customerActions.length > 0 || unknownActions.length > 0) ? (
          <div className="pl-6 space-y-3">
            {myActions.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-1">My Actions</h4>
                <ul className="space-y-1">
                  {myActions.map((a, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-teams-icon-DEFAULT">•</span>
                      <span>{a.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {customerActions.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-1">Customer Actions</h4>
                <ul className="space-y-1">
                  {customerActions.map((a, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-teams-icon-DEFAULT">•</span>
                      <span>{a.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {unknownActions.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-muted-foreground mb-1">Other Actions</h4>
                <ul className="space-y-1">
                  {unknownActions.map((a, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-teams-icon-DEFAULT">•</span>
                      <span>{a.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <p className="pl-6 text-sm text-muted-foreground">No next steps recorded.</p>
        )}
      </div>

      {/* Action Items */}
      {data.action_item?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <ListChecks className="w-4 h-4 text-teams-icon-DEFAULT" />
            <h3 className="text-sm font-medium">Action Items</h3>
          </div>
          <ul className="pl-6 space-y-1">
            {data.action_item.map((item, i) => (
              <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                <span className="text-teams-icon-DEFAULT">•</span>
                <span>{item.task}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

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
