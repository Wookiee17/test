import { useEffect, useRef, useState } from "react";
import { Activity, AlertCircle, PlusCircle } from "lucide-react";
import LogActivityDialog from "./LogActivityDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useContactTimelineData } from "../hooks/useContactTimelineData";
import TimelineSkeletonRows from "../timeline/TimelineSkeletonRows";
import TimelineInteractionItem from "../timeline/TimelineInteractionItem";
import TimelineEmailCard from "../timeline/TimelineEmailCard";
import TimelineMeetingCard from "../timeline/TimelineMeetingCard";
import TimelineUpcomingSeparator from "../timeline/TimelineUpcomingSeparator";
import { MeetingDetailsPopup } from "../../meetings/MeetingDetailsPopup";
import type {
  TimelineActivityItem,
  InteractionPayload,
  EmailPayload,
  MeetingPayload,
  RawEmail,
  RawMeeting,
} from "../timeline/types";

interface ContactTimelineFeedProps {
  contactId: string;
  contactEmail?: string;
  outreachCooldown?: string;
}

function getEmailBody(email: RawEmail): string {
  const raw =
    email.body ||
    email.Body ||
    email.htmlBody ||
    email.HtmlBody ||
    email.textBody ||
    email.TextBody ||
    email.content ||
    email.Content;

  if (typeof raw === "string") {
    return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 2000);
  }
  if (raw && typeof raw === "object") {
    const content = (raw as Record<string, unknown>).content || (raw as Record<string, unknown>).Content;
    if (typeof content === "string") return content.replace(/<[^>]+>/g, " ").trim().slice(0, 2000);
  }
  return email.bodyPreview as string || email.BodyPreview as string || "";
}

function getEmailSubject(email: RawEmail): string {
  return (email.subject as string) || (email.Subject as string) || "(no subject)";
}

function getEmailFrom(email: RawEmail): string {
  const from = email.from || email.From;
  if (typeof from === "string") return from;
  if (from && typeof from === "object") {
    const f = from as Record<string, unknown>;
    const ea = f.emailAddress as Record<string, string> | undefined;
    return ea?.name || ea?.address || String(from);
  }
  return "Unknown";
}

function getEmailTo(email: RawEmail): string {
  const to = email.to || email.To;
  if (typeof to === "string") return to;
  if (Array.isArray(to)) return to.map((t) => (typeof t === "string" ? t : (t as Record<string, string>)?.address || "")).filter(Boolean).join(", ");
  if (to && typeof to === "object") {
    const ea = (to as Record<string, unknown>).emailAddress as Record<string, string> | undefined;
    return ea?.address || ea?.name || String(to);
  }
  return "";
}

export default function ContactTimelineFeed({
  contactId,
  contactEmail,
}: ContactTimelineFeedProps) {
  const { pastItems, upcomingItems, isLoading, pendingLoaders, errors, hasMoreEmails, loadMoreEmails, refresh } =
    useContactTimelineData(contactId, contactEmail);

  const [selectedEmail, setSelectedEmail] = useState<RawEmail | null>(null);
  const [selectedMeeting, setSelectedMeeting] = useState<RawMeeting | null>(null);
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Infinite scroll for emails
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollHeight, scrollTop, clientHeight } = container;
      if (scrollHeight - scrollTop - clientHeight < 80 && hasMoreEmails) {
        loadMoreEmails();
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [hasMoreEmails, loadMoreEmails]);

  function renderItem(item: TimelineActivityItem) {
    switch (item.type) {
      case "email-card":
        return (
          <TimelineEmailCard
            key={item.id}
            email={item.payload as EmailPayload}
            onOpen={setSelectedEmail}
          />
        );
      case "meeting-card":
      case "upcoming-meeting":
        return (
          <TimelineMeetingCard
            key={item.id}
            meeting={item.payload as MeetingPayload}
            onOpen={setSelectedMeeting}
          />
        );
      case "interaction":
      default:
        return (
          <TimelineInteractionItem
            key={item.id}
            item={item.payload as InteractionPayload}
            timestamp={item.timestamp}
          />
        );
    }
  }

  const hasAnyError = errors.interaction || errors.emails || errors.meetings;
  const isEmpty = !isLoading && pastItems.length === 0 && upcomingItems.length === 0;

  return (
    <>
      <Card className="flex flex-col h-full bg-transparent">
        <CardHeader className="pb-2 pt-3 px-3 flex-shrink-0">
          <CardTitle className="text-sm font-semibold text-teams-foreground flex items-center gap-2">
            <Activity className="w-4 h-4 text-teams-primary" />
            Timeline
            {/* <button
              onClick={() => setLogDialogOpen(true)}
              title="Log Activity"
              aria-label="Log Activity"
              className="ml-auto text-muted-foreground hover:text-foreground transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
            </button> */}
          </CardTitle>
        </CardHeader>

        <LogActivityDialog
          open={logDialogOpen}
          onOpenChange={setLogDialogOpen}
          contactId={contactId}
          onSuccess={refresh}
        />

        <CardContent className="flex-1 min-h-0 overflow-y-auto p-0" ref={scrollContainerRef}>
          {/* Full skeleton — only when nothing has loaded yet */}
          {isLoading && pastItems.length === 0 && upcomingItems.length === 0 && (
            <TimelineSkeletonRows count={6} />
          )}

          {/* Empty state */}
          {isEmpty && !hasAnyError && (
            <div className="flex flex-col items-center justify-center h-32 text-center px-4">
              <Activity className="w-8 h-8 text-muted-foreground/40 mb-2" />
              <p className="text-sm text-muted-foreground">No activity recorded yet</p>
            </div>
          )}

          {/* Partial error notices */}
          {(errors.emails || errors.meetings || errors.interaction) && (
            <div className="px-3 py-1.5">
              {errors.emails && (
                <div className="flex items-center gap-1.5 text-[11px] text-amber-600 mb-1">
                  <AlertCircle className="w-3 h-3" />
                  Emails unavailable
                </div>
              )}
              {errors.meetings && (
                <div className="flex items-center gap-1.5 text-[11px] text-amber-600 mb-1">
                  <AlertCircle className="w-3 h-3" />
                  Meetings unavailable
                </div>
              )}
              {errors.interaction && (
                <div className="flex items-center gap-1.5 text-[11px] text-amber-600">
                  <AlertCircle className="w-3 h-3" />
                  Interaction history unavailable
                </div>
              )}
            </div>
          )}

          {/* Upcoming zone — solid connector */}
          {upcomingItems.length > 0 && (
            <div className="relative">
              <div
                className="absolute top-[22px] bottom-[22px] pointer-events-none"
                style={{
                  left: 25,
                  width: 2,
                  zIndex: 1,
                  backgroundColor: "hsl(var(--muted-foreground)/0.4)",
                }}
              />
              {upcomingItems.map((item) => renderItem(item))}
            </div>
          )}

          {/* Separator */}
          {upcomingItems.length > 0 && <TimelineUpcomingSeparator />}

          {/* Past zone — dotted connector */}
          {pastItems.length > 0 && (
            <div className="relative">
              <div
                className="absolute top-[22px] bottom-[22px] pointer-events-none"
                style={{
                  left: 26,
                  width: 2,
                  zIndex: 1,
                  backgroundImage: "repeating-linear-gradient(to bottom, hsl(var(--muted-foreground)/0.5) 0px, hsl(var(--muted-foreground)/0.5) 4px, transparent 4px, transparent 9px)",
                }}
              />
              {pastItems.map((item) => renderItem(item))}
            </div>
          )}

          {/* Partial skeleton — shown when some APIs still loading but we already have some data */}
          {!isLoading && (pendingLoaders.emails || pendingLoaders.meetings || pendingLoaders.interactions) && (
            <div className="px-3 pb-1">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="flex-1 h-px bg-muted-foreground/20" />
                <span className="text-[10px] text-muted-foreground/50 whitespace-nowrap">loading more…</span>
                <div className="flex-1 h-px bg-muted-foreground/20" />
              </div>
              <TimelineSkeletonRows count={3} />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Email detail dialog */}
      <Dialog open={!!selectedEmail} onOpenChange={(open) => { if (!open) setSelectedEmail(null); }}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold pr-8 break-words">
              {selectedEmail ? getEmailSubject(selectedEmail) : ""}
            </DialogTitle>
          </DialogHeader>
          {selectedEmail && (
            <div className="space-y-3">
              <div className="text-xs text-teams-foreground-muted space-y-1">
                <div><span className="font-medium">From:</span> {getEmailFrom(selectedEmail)}</div>
                <div><span className="font-medium">To:</span> {getEmailTo(selectedEmail)}</div>
              </div>
              <div className="border-t border-teams-border pt-3">
                <p className="text-sm text-teams-foreground whitespace-pre-wrap break-words leading-relaxed">
                  {getEmailBody(selectedEmail) || "No content available."}
                </p>
              </div>
              {Array.isArray(selectedEmail.replies) && selectedEmail.replies.length > 0 && (
                <div className="border-t border-teams-border pt-3">
                  <p className="text-xs font-medium text-teams-foreground-muted mb-2">
                    {selectedEmail.replies.length} {selectedEmail.replies.length === 1 ? "reply" : "replies"}
                  </p>
                  {selectedEmail.replies.slice(0, 5).map((reply, idx) => (
                    <div key={idx} className="border-l-2 border-teams-border/50 pl-3 mb-3">
                      <p className="text-xs text-teams-foreground-muted mb-1">{getEmailFrom(reply)}</p>
                      <p className="text-sm text-teams-foreground whitespace-pre-wrap break-words">
                        {getEmailBody(reply) || "No content."}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Meeting detail popup */}
      {selectedMeeting && (
        <MeetingDetailsPopup
          meeting={selectedMeeting as any}
          isOpen={!!selectedMeeting}
          onClose={() => setSelectedMeeting(null)}
        />
      )}
    </>
  );
}
