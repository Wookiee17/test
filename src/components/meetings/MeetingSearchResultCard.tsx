import { useNavigate } from "react-router-dom";
import { Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MeetingSearchResult } from "@/types";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatDateTime(startAt: string, endAt: string): string {
  try {
    const start = new Date(startAt);
    const end   = new Date(endAt);
    const dateStr = start.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    const startTime = start.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    const endTime   = end.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
    return `${dateStr} · ${startTime} – ${endTime}`;
  } catch {
    return startAt;
  }
}

function isToday(dateStr: string): boolean {
  try {
    return new Date(dateStr).toDateString() === new Date().toDateString();
  } catch {
    return false;
  }
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface MeetingSearchResultCardProps {
  result: MeetingSearchResult;
  isSelected?: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────
export function MeetingSearchResultCard({ result, isSelected }: MeetingSearchResultCardProps) {
  const navigate  = useNavigate();
  const today     = isToday(result.startAt);
  const dayNumber = new Date(result.startAt).getDate();

  // Compact contacts display — first name only, "+N more" if multiple
  const contactsDisplay = result.contacts.length === 0
    ? null
    : result.contacts.length === 1
    ? result.contacts[0]
    : `${result.contacts[0]} +${result.contacts.length - 1} more`;

  return (
    <div
      onClick={() => navigate(`/m/${result.id}`)}
      className={cn(
        "w-full px-4 py-3 cursor-pointer hover:bg-teams-hover teams-transition border-b border-teams-divider",
        isSelected && "bg-teams-hover"
      )}
    >
      <div className="flex items-start gap-3">
        {/* Calendar icon box — matches normal list item */}
        <div className="w-8 h-8 rounded-md flex flex-col items-center justify-center flex-shrink-0 bg-teams-background border border-teams-divider">
          <Calendar className="w-4 h-4 text-muted-foreground" strokeWidth={1.5} />
          <span className={cn("text-[8px] font-medium text-muted-foreground leading-tight mt-0.5", today && "text-[7px]")}>
            {today ? "TODAY" : dayNumber}
          </span>
        </div>

        {/* Text content */}
        <div className="flex-1 min-w-0 space-y-1.5">
          {/* Title */}
          <h3 className="text-sm font-medium truncate leading-tight">{result.title}</h3>

          {/* Date/time */}
          <p className="text-xs text-muted-foreground truncate leading-relaxed">
            {formatDateTime(result.startAt, result.endAt)}
          </p>

          {/* Contacts — compact, single line */}
          {contactsDisplay && (
            <p className="text-xs text-muted-foreground truncate leading-relaxed flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center bg-blue-100 text-blue-600 rounded-full w-4 h-4 flex-shrink-0">
                <span className="text-[8px] font-medium">{result.contacts.length}</span>
              </span>
              {contactsDisplay}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
