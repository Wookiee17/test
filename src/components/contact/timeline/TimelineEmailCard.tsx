import { Mail, ArrowDownLeft, ArrowUpRight, MessageSquare } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { EmailPayload, RawEmail } from "./types";

interface TimelineEmailCardProps {
  email: EmailPayload;
  onOpen: (raw: RawEmail) => void;
}

function formatRelativeTime(timestamp: string): string {
  try {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
      .replace(/^about /, "")
      .replace("less than a minute ago", "just now");
  } catch {
    return timestamp;
  }
}

export default function TimelineEmailCard({ email, onOpen }: TimelineEmailCardProps) {
  const truncatedSubject =
    email.subject.length > 60 ? email.subject.slice(0, 60) + "…" : email.subject;

  return (
    <button
      type="button"
      onClick={() => onOpen(email.raw)}
      title="Open full email"
      aria-label={`Open full email: ${email.subject || "(no subject)"}`}
      className="w-full flex items-start gap-3 px-3 py-2 text-left hover:bg-muted/50 transition-colors rounded cursor-pointer group"
    >
      {/* Icon */}
      <div className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-teams"
        style={{ boxShadow: "0 0 0 1.5px #10B98160" }}>
        <Mail className="w-3.5 h-3.5" style={{ color: "#10B981" }} />
        {!!email.providerId && (
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-background border border-border flex items-center justify-center overflow-hidden">
            <img
              src={`https://wcst01.blob.core.windows.net/provider/${email.providerId}.png`}
              alt="provider"
              className="w-3 h-3 object-contain"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Direction badge */}
          <span className={`inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded ${
            email.direction === "sent"
              ? "bg-blue-500/10 text-blue-600"
              : "bg-green-500/10 text-green-600"
          }`}>
            {email.direction === "sent" ? (
              <ArrowUpRight className="w-2.5 h-2.5" />
            ) : (
              <ArrowDownLeft className="w-2.5 h-2.5" />
            )}
            {email.direction === "sent" ? "Sent" : "Received"}
          </span>

          {/* Subject */}
          <span className="text-sm text-teams-foreground font-medium truncate flex-1">
            {truncatedSubject}
          </span>
        </div>

        {/* From + reply count row */}
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-teams-foreground-muted truncate">
            {email.from}
          </span>
          {email.replyCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-[10px] text-teams-foreground-muted flex-shrink-0">
              <MessageSquare className="w-2.5 h-2.5" />
              {email.replyCount}
            </span>
          )}
        </div>
      </div>

      {/* Timestamp */}
      <span className="text-xs text-teams-foreground-muted flex-shrink-0 whitespace-nowrap mt-0.5">
        {formatRelativeTime(email.receivedAt)}
      </span>
    </button>
  );
}
