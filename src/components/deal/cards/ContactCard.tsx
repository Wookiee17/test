import React from "react";
import { Linkedin } from "lucide-react";
import {
  Mail20Regular,
  Chat20Regular,
  CalendarLtr20Regular,
  Call20Regular,
  TaskListSquareLtr20Regular,
  Note20Regular,
} from "@fluentui/react-icons";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/components/ui/use-toast";
import { getRoleColor } from "@/components/company/orgChartComponents/utils/roleUtils";
import { getPersonaColor } from "@/components/company/orgChartComponents/utils/personaUtils";
import { getInitials, getAvatarColor } from "../utils/contactCardUtils";
import { COLORS } from "@/lib/colors";
import { ActivityType } from "@/types";
import { cn } from "@/lib/utils";

export interface NormalizedContact {
  id?: string;
  name: string;
  email?: string;
  title?: string;
  designation?: string; // PYK uses this; card renders designation ?? title
  avatar?: string;      // PYK field name
  profile_pic?: string; // ELT/PYSK field name
  linkedin?: string;    // PYK field name
  linked_in?: string;   // ELT/PYSK field name
  role?: string;
  persona?: string;
  isAlumni?: boolean | string; // ELT only
  stats?: {                    // PYK only
    emailSent: number;
    emailReceived: number;
    dmsSent: number;
    callsDone: number;
    eventsScheduled: number;
    tasksDone: number;
    notesDone: number;
  };
}

interface ContactCardProps {
  contact: NormalizedContact;
  variant: "pyk" | "elt" | "pysk";
  onClick?: () => void;
  statsLoading?: boolean;
  onStatClick?: (activityType: ActivityType) => void;
}

export function ContactCard({
  contact,
  variant,
  onClick,
  statsLoading,
  onStatClick,
}: ContactCardProps) {
  const displayName = contact.name || contact.email || "Unknown";
  const titleLine = contact.designation || contact.title;
  const linkedInUrl = contact.linkedin || contact.linked_in;
  const avatarUrl = contact.avatar || contact.profile_pic;

  const showRole =
    !!contact.role && contact.role.toLowerCase() !== "none";
  const showPersona =
    !!contact.persona && contact.persona.toLowerCase() !== "none";
  const showAlumni =
    variant === "elt" &&
    (contact.isAlumni === true ||
      contact.isAlumni === "Yes" ||
      contact.isAlumni === "yes");

  const handleLinkedInClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!linkedInUrl) return;
    const url = linkedInUrl.startsWith("http")
      ? linkedInUrl
      : `https://linkedin.com/in/${linkedInUrl}`;
    const w = window.open(url, "linkedin_window", "noopener,noreferrer,width=1024,height=768");
    if (!w) {
      toast({
        title: "Popup blocked",
        description: "Please allow popups to open LinkedIn profiles.",
      });
    }
  };

  return (
    <div
      className={cn(
        "flex items-start gap-3",
        variant === "pyk"
          ? "py-2 pr-3 border-0 hover:bg-muted/30"
          : "group p-1 rounded-md hover:bg-muted/50 transition-colors",
        onClick ? "cursor-pointer" : "cursor-default"
      )}
      onClick={onClick}
    >
      {/* Avatar */}
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 relative",
          getAvatarColor(displayName)
        )}
      >
        {!avatarUrl && (
          <span
            style={{
              color: "#fff",
              fontSize: "12px",
              fontWeight: 600,
              lineHeight: 1,
              position: "relative",
              zIndex: 1,
              userSelect: "none",
            }}
          >
            {getInitials(displayName)}
          </span>
        )}
        {avatarUrl && (
          <img
            src={avatarUrl}
            alt={displayName}
            className="absolute inset-0 w-full h-full rounded-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Row 1: Name + badges */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <p className="text-xs font-medium truncate">
            {contact.name?.trim() ? (
              contact.name
            ) : (
              "no name"
            )}
          </p>
          {showRole && (
            <Badge
              className={`text-[10px] px-1.5 py-0 font-normal ${getRoleColor(contact.role as any)}`}
            >
              {contact.role}
            </Badge>
          )}
          {showPersona && (
            <Badge
              className={`text-[10px] px-1.5 py-0 font-normal ${getPersonaColor(contact.persona as any)}`}
            >
              {contact.persona}
            </Badge>
          )}
          {showAlumni && (
            <span
              className="text-[10px] font-medium"
              style={{ color: COLORS.STATUS.WARNING }}
            >
              Alumni
            </span>
          )}
        </div>

        {/* Row 2: Title/designation — only if present */}
        {titleLine && (
          <p className="text-xs text-muted-foreground truncate">{titleLine}</p>
        )}

        {/* Row 3: Email — only if present */}
        {contact.email && (
          <p className="text-xs text-muted-foreground truncate">
            {contact.email}
          </p>
        )}

        {/* Row 4: Stats (PYK only) — icon on top, number below */}
        {variant === "pyk" &&
          (statsLoading ? (
            <div className="mt-2 flex gap-4">
              <Skeleton className="h-8 w-32" />
            </div>
          ) : contact.stats ? (
            <div className="mt-2 flex flex-wrap items-start gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5",
                  onStatClick &&
                    "cursor-pointer hover:opacity-80 transition-opacity"
                )}
                title="Emails sent"
                onClick={
                  onStatClick
                    ? (e) => {
                        e.stopPropagation();
                        onStatClick("email-sent");
                      }
                    : undefined
                }
              >
                <span className="font-medium leading-none">{contact.stats.emailSent}</span>
                <Mail20Regular style={{ fontSize: 12, color: "#EF4444" }} />
              </div>
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5",
                  onStatClick &&
                    "cursor-pointer hover:opacity-80 transition-opacity"
                )}
                title="Emails received"
                onClick={
                  onStatClick
                    ? (e) => {
                        e.stopPropagation();
                        onStatClick("email-received");
                      }
                    : undefined
                }
              >
                <span className="font-medium leading-none">
                  {contact.stats.emailReceived}
                </span>
                <Mail20Regular style={{ fontSize: 12, color: "#10B981" }} />
              </div>
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5",
                  onStatClick &&
                    "cursor-pointer hover:opacity-80 transition-opacity"
                )}
                title="DMs sent"
                onClick={
                  onStatClick
                    ? (e) => {
                        e.stopPropagation();
                        onStatClick("dm");
                      }
                    : undefined
                }
              >
                <span className="font-medium leading-none">{contact.stats.dmsSent}</span>
                <Chat20Regular style={{ fontSize: 12, color: "#444791" }} />
              </div>
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5",
                  onStatClick &&
                    "cursor-pointer hover:opacity-80 transition-opacity"
                )}
                title="Calls"
                onClick={
                  onStatClick
                    ? (e) => {
                        e.stopPropagation();
                        onStatClick("calls");
                      }
                    : undefined
                }
              >
                <span className="font-medium leading-none">{contact.stats.callsDone}</span>
                <Call20Regular style={{ fontSize: 12, color: "#EC4899" }} />
              </div>
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5",
                  onStatClick &&
                    "cursor-pointer hover:opacity-80 transition-opacity"
                )}
                title="Meetings"
                onClick={
                  onStatClick
                    ? (e) => {
                        e.stopPropagation();
                        onStatClick("meetings");
                      }
                    : undefined
                }
              >
                <span className="font-medium leading-none">
                  {contact.stats.eventsScheduled}
                </span>
                <CalendarLtr20Regular style={{ fontSize: 12, color: "#8B5CF6" }} />
              </div>
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5",
                  onStatClick &&
                    "cursor-pointer hover:opacity-80 transition-opacity"
                )}
                title="Tasks"
                onClick={
                  onStatClick
                    ? (e) => {
                        e.stopPropagation();
                        onStatClick("tasks");
                      }
                    : undefined
                }
              >
                <span className="font-medium leading-none">{contact.stats.tasksDone}</span>
                <TaskListSquareLtr20Regular style={{ fontSize: 12, color: "#22C55E" }} />
              </div>
              <div
                className={cn(
                  "flex flex-col items-center gap-0.5",
                  onStatClick &&
                    "cursor-pointer hover:opacity-80 transition-opacity"
                )}
                title="Notes"
                onClick={
                  onStatClick
                    ? (e) => {
                        e.stopPropagation();
                        onStatClick("notes");
                      }
                    : undefined
                }
              >
                <span className="font-medium leading-none">{contact.stats.notesDone}</span>
                <Note20Regular style={{ fontSize: 12, color: "#0EA5E9" }} />
              </div>
            </div>
          ) : null)}
      </div>

      {/* LinkedIn button — only if URL is present */}
      {linkedInUrl && (
        <button
          onClick={handleLinkedInClick}
          className="flex-shrink-0 self-center p-0.5 rounded hover:bg-blue-50 transition-colors"
          title="View LinkedIn profile"
        >
          <Linkedin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
        </button>
      )}
    </div>
  );
}
