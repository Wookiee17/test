import { useNavigate } from "react-router-dom";
import { Calendar, Users, Building2 } from "lucide-react";
import type { MeetingSearchResult } from "@/types";

// ─── Highlight helper ────────────────────────────────────────────────────────
/**
 * Splits `text` around case-insensitive matches of `term` and wraps matches
 * in a <mark> element. Returns an array of React nodes.
 */
function HighlightedText({
  text,
  term,
}: {
  text: string;
  term?: string;
}) {
  if (!term || term.trim().length < 2) {
    return <span>{text}</span>;
  }

  const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escapedTerm})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark
            key={i}
            className="bg-yellow-100 text-yellow-800 rounded px-0.5"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

// ─── Date formatter ──────────────────────────────────────────────────────────
function formatDateRange(startAt: string, endAt: string): string {
  try {
    const start = new Date(startAt);
    const end = new Date(endAt);
    const dateStr = start.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    const startTime = start.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
    const endTime = end.toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    });
    return `${dateStr} · ${startTime} – ${endTime}`;
  } catch {
    return startAt;
  }
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface MeetingSearchResultCardProps {
  result: MeetingSearchResult;
  highlightTerm?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────
export function MeetingSearchResultCard({
  result,
  highlightTerm,
}: MeetingSearchResultCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/m/${result.id}`);
  };

  const contactsDisplay =
    result.contacts.length > 0 ? result.contacts.join(", ") : "—";
  const accountsDisplay =
    result.accountNames.length > 0 ? result.accountNames.join(", ") : "—";

  return (
    <div
      onClick={handleClick}
      className="cursor-pointer rounded-lg border border-border bg-card p-4 hover:bg-muted/50 transition-colors"
    >
      {/* Title */}
      <p className="font-semibold text-sm text-foreground leading-snug mb-1">
        {result.title}
      </p>

      {/* Date/time */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
        <Calendar className="h-3.5 w-3.5 shrink-0" />
        <span>{formatDateRange(result.startAt, result.endAt)}</span>
      </div>

      {/* Contacts & Accounts row */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 mb-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5 shrink-0" />
          <span>{contactsDisplay}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Building2 className="h-3.5 w-3.5 shrink-0" />
          <span>{accountsDisplay}</span>
        </div>
      </div>

      {/* Description snippet with highlight */}
      {result.descriptionSnippet && (
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          <HighlightedText text={result.descriptionSnippet} term={highlightTerm} />
        </p>
      )}
    </div>
  );
}
