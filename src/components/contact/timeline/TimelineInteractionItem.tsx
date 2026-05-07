import { useState } from "react";
import {
  Mail20Regular,
  Chat20Regular,
  CalendarLtr20Regular,
  Video20Regular,
  Mic20Regular,
  Call20Regular,
} from "@fluentui/react-icons";
import { formatDistanceToNow } from "date-fns";
import type { InteractionPayload } from "./types";
// import { TranslateIcon } from "@/components/common/TranslateIcon";

interface TimelineInteractionItemProps {
  item: InteractionPayload;
  timestamp: string;
}

function getInteractionDetails(type: string): { Icon: React.ComponentType<{ style?: React.CSSProperties; className?: string }>; color: string; label: string } {
  const normalized = type.toLowerCase().replace(/\s+/g, "");
  switch (normalized) {
    case "email":
      return { Icon: Mail20Regular, color: "#EF4444", label: "Email" };
    case "videonote":
    case "video":
      return { Icon: Video20Regular, color: "#F59E0B", label: "Video Note" };
    case "voicenote":
    case "voicemessage":
    case "voice":
      return { Icon: Mic20Regular, color: "#10B981", label: "Voice Note" };
    case "meeting":
      return { Icon: CalendarLtr20Regular, color: "#8B5CF6", label: "Meeting" };
    case "dm":
    case "directmessage":
      return { Icon: Chat20Regular, color: "#444791", label: "DM" };
    case "call":
      return { Icon: Call20Regular, color: "#EC4899", label: "Call" };
    default:
      return { Icon: Chat20Regular, color: "#6B7280", label: type || "Activity" };
  }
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

export default function TimelineInteractionItem({ item, timestamp }: TimelineInteractionItemProps) {
  const { Icon, color, label } = getInteractionDetails(item.interactionType);
  const originalText = item.activityText || label;
  const [displayText, setDisplayText] = useState(originalText);

  return (
    <div className="flex items-start gap-3 px-3 py-2 text-sm">
      <div
        className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-teams"
        style={{ boxShadow: `0 0 0 1.5px ${color}60` }}
      >
        <Icon style={{ color, fontSize: 14 }} />
        {item.providerId ? (
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-background border border-border flex items-center justify-center overflow-hidden">
            <img
              src={`https://wcst01.blob.core.windows.net/provider/${item.providerId}.png`}
              alt="provider"
              className="w-3 h-3 object-contain"
              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
            />
          </div>
        ) : item.sourceLabel?.toLowerCase() === "dm" ? (
          <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-background border border-border flex items-center justify-center overflow-hidden">
            <Chat20Regular style={{ color: "#444791", fontSize: 10 }} />
          </div>
        ) : null}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start gap-1">
          <p className="text-teams-foreground text-sm leading-snug break-words line-clamp-2">{displayText}</p>
        </div>
        <div className="flex items-center justify-between gap-2 mt-0.5">
          {item.sourceLabel && (
            <span className="text-teams-foreground-muted text-xs">{item.sourceLabel}</span>
          )}
          <span className="text-xs text-teams-foreground-muted whitespace-nowrap ml-auto">
            {formatRelativeTime(timestamp)}
          </span>
        </div>
      </div>
    </div>
  );
}
