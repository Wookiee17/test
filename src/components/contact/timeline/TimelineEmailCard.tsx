import { Mail } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { MessageSquare } from "lucide-react";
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

function DirectionBadge({ direction }: { direction: "sent" | "received" }) {
  const isOut = direction === "sent";
  return (
    <div
      style={{
        position: "absolute",
        right: -3,
        top: -3,
        width: 14,
        height: 14,
        borderRadius: "50%",
        background: "#1e1e1e",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: isOut ? "#2cb6d0" : "#9e9e9e",
        zIndex: 2,
      }}
    >
      {isOut ? (
        <svg width="8" height="8" viewBox="0 0 8 8">
          <path d="M2.2 5.8 5.8 2.2 M5.8 2.2 H3 M5.8 2.2 V5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      ) : (
        <svg width="8" height="8" viewBox="0 0 8 8">
          <path d="M5.8 2.2 2.2 5.8 M2.2 5.8 H5 M2.2 5.8 V3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
      )}
    </div>
  );
}

export default function TimelineEmailCard({ email, onOpen }: TimelineEmailCardProps) {
  return (
    <div className="relative flex gap-3 px-2">
      {/* 32px icon marker */}
      <div className="relative flex-shrink-0" style={{ width: 32, height: 32, marginTop: 6, zIndex: 1, borderRadius: "50%", background: "#141414" }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: "50%",
            background: "color-mix(in oklab, #10B981 12%, #141414)",
            border: "1px solid #10B98130",
            boxShadow: "0 0 0 1.5px #10B98140",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxSizing: "border-box",
          }}
        >
          <Mail style={{ width: 16, height: 16, color: "#10B981" }} />
        </div>

        {/* Direction badge — top-right */}
        <DirectionBadge direction={email.direction} />

        {/* Provider badge — bottom-left */}
        {email.providerId && (
          <div
            style={{
              position: "absolute",
              left: -5,
              bottom: -5,
              width: 15,
              height: 15,
              borderRadius: 5,
              background: "#1e1e1e",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 2,
              overflow: "hidden",
            }}
          >
            <img
              src={`https://wcst01.blob.core.windows.net/provider/${email.providerId}.png`}
              alt="provider"
              style={{ width: 11, height: 11, objectFit: "contain" }}
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        )}
      </div>

      {/* Detail card */}
      <button
        type="button"
        onClick={() => onOpen(email.raw)}
        title="Open full email"
        aria-label={`Open full email: ${email.subject || "(no subject)"}`}
        className="flex-1 min-w-0 text-left transition-colors"
        style={{
          background: "#292929",
          border: "1px solid #383838",
          borderRadius: 8,
          padding: "10px 12px",
          cursor: "pointer",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = "#2e2e2e";
          (e.currentTarget as HTMLButtonElement).style.borderColor = "#575757";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = "#292929";
          (e.currentTarget as HTMLButtonElement).style.borderColor = "#383838";
        }}
      >
        {/* Row 1: subject + timestamp */}
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate" style={{ font: "600 13px/18px var(--font-sans, sans-serif)", color: "#f5f5f5", minWidth: 0 }}>
            {email.subject || "(no subject)"}
          </span>
          <span className="flex-shrink-0 whitespace-nowrap" style={{ font: "400 11px/16px var(--font-sans, sans-serif)", color: "#757575" }}>
            {formatRelativeTime(email.receivedAt)}
          </span>
        </div>

        {/* Row 2: from + reply count */}
        <div className="flex items-center gap-2 mt-0.5">
          <span className="truncate" style={{ font: "400 12.5px/17px var(--font-sans, sans-serif)", color: "#c7c7c7" }}>
            {email.from}
          </span>
          {email.replyCount > 0 && (
            <span className="flex items-center gap-0.5 flex-shrink-0" style={{ font: "400 11px/15px var(--font-sans, sans-serif)", color: "#757575" }}>
              <MessageSquare style={{ width: 10, height: 10 }} />
              {email.replyCount}
            </span>
          )}
        </div>
      </button>
    </div>
  );
}
