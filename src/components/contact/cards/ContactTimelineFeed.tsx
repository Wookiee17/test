import { useEffect, useRef, useState } from "react";
import { Activity, PlusCircle, Loader2, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import LogActivityDialog from "./LogActivityDialog";
import DeleteActivityDialog, { type DeletableActivity } from "./DeleteActivityDialog";
import type { ContactActivity } from "@/api/activityApi";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useContactTimelineData } from "../hooks/useContactTimelineData";
import { useEmailDetail, getEmailActivityUuid, extractEmailBody } from "../hooks/useEmailDetail";
import { sanitizeEmailHtml, looksLikeHtml } from "@/utils/sanitizeHtml";
import TimelineSkeletonRows from "../timeline/TimelineSkeletonRows";
import TimelineInteractionItem, { getInteractionDetails, getSubject, isSubjectType, formatRelativeTime } from "../timeline/TimelineInteractionItem";
import TimelineEmailCard from "../timeline/TimelineEmailCard";
import TimelineMeetingCard from "../timeline/TimelineMeetingCard";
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
  /** All of the contact's email addresses (primary first); used to query every
   *  address, not just the primary. Defaults to [contactEmail] when omitted. */
  contactEmails?: string[];
  outreachCooldown?: string;
  onMeetingClick?: (meeting: { id: string; subject?: string; start?: string; end?: string; location?: string }) => void;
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

  // SAL-596: no character cap — the full view must show the complete body.
  if (typeof raw === "string") {
    return raw.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
  if (raw && typeof raw === "object") {
    const content = (raw as Record<string, unknown>).content || (raw as Record<string, unknown>).Content;
    if (typeof content === "string") return content.replace(/<[^>]+>/g, " ").trim();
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
  contactEmails,
  onMeetingClick,
}: ContactTimelineFeedProps) {
  const { pastItems, upcomingItems, isLoading, pendingLoaders, errors, hasMoreEmails, loadMoreEmails, refresh } =
    useContactTimelineData(contactId, contactEmail, contactEmails);

  const [selectedEmail, setSelectedEmail] = useState<RawEmail | null>(null);
  const [selectedMeeting, setSelectedMeeting] = useState<RawMeeting | null>(null);
  const [logDialogOpen, setLogDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ContactActivity | null>(null);
  const [deletingActivity, setDeletingActivity] = useState<DeletableActivity | null>(null);
  const [selectedInteraction, setSelectedInteraction] = useState<{ payload: InteractionPayload; timestamp: string } | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // SAL-596: full email body for the open modal. Keyed by activity id; enabled
  // only while the modal is open, so a late response can't paint a closed modal.
  const emailUuid = getEmailActivityUuid(selectedEmail);
  const {
    data: emailDetail,
    isLoading: emailDetailLoading,
    isError: emailDetailError,
    error: emailDetailErrorObj,
    refetch: refetchEmailDetail,
  } = useEmailDetail(emailUuid, !!selectedEmail);

  function stripHtml(s?: string): string {
    if (!s) return "";
    return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  function handleEditInteraction(payload: InteractionPayload) {
    if (payload.activity) setEditingActivity(payload.activity);
  }

  function handleDeleteInteraction(payload: InteractionPayload) {
    if (!payload.activityId) return;
    const label = payload.activityType || payload.interactionType || "Activity";
    setDeletingActivity({
      activityId: payload.activityId,
      label: label.charAt(0).toUpperCase() + label.slice(1).toLowerCase(),
      snippet: stripHtml(payload.activityText).slice(0, 80) || undefined,
    });
  }

  // Refetch immediately when an interaction is logged for this contact
  // (dispatched by LogInteractionDialog from the contact header).
  useEffect(() => {
    const onLogged = (e: Event) => {
      const detail = (e as CustomEvent).detail as { contactId?: string } | undefined;
      if (!detail?.contactId || detail.contactId === contactId) refresh();
    };
    window.addEventListener("contact-activity-logged", onLogged);
    return () => window.removeEventListener("contact-activity-logged", onLogged);
  }, [contactId, refresh]);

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
            onOpen={(raw: RawMeeting) => {
              if (onMeetingClick) {
                onMeetingClick({ id: raw.id, subject: raw.subject, start: raw.start, end: raw.end, location: raw.location ?? undefined });
              } else {
                setSelectedMeeting(raw);
              }
            }}
          />
        );
      case "interaction":
      default:
        return (
          <TimelineInteractionItem
            key={item.id}
            item={item.payload as InteractionPayload}
            timestamp={item.timestamp}
            isFuture={!item.isPast}
            onEdit={handleEditInteraction}
            onDelete={handleDeleteInteraction}
            onOpen={(payload, ts) => setSelectedInteraction({ payload, timestamp: ts })}
          />
        );
    }
  }

  const isEmpty = !isLoading && pastItems.length === 0 && upcomingItems.length === 0;

  return (
    <>
      <Card className={`flex flex-col bg-transparent ${isEmpty ? "" : "h-full"}`}>
        <CardHeader className="pb-2 pt-3 px-3 flex-shrink-0">
          <CardTitle className="text-sm font-semibold text-teams-foreground flex items-center gap-2">
            <Activity className="w-4 h-4 text-teams-primary" />
            Timeline
            <button
              onClick={() => setLogDialogOpen(true)}
              title="Log Activity"
              aria-label="Log Activity"
              className="ml-auto text-muted-foreground hover:text-foreground transition-colors"
            >
              <PlusCircle className="w-4 h-4" />
            </button>
          </CardTitle>
        </CardHeader>

        <LogActivityDialog
          open={logDialogOpen}
          onOpenChange={setLogDialogOpen}
          contactId={contactId}
          onSuccess={refresh}
        />

        {/* SAL-600: edit an existing rep-logged activity */}
        <LogActivityDialog
          mode="edit"
          activity={editingActivity}
          open={!!editingActivity}
          onOpenChange={(open) => { if (!open) setEditingActivity(null); }}
          contactId={contactId}
          onSuccess={() => { setEditingActivity(null); refresh(); }}
        />

        {/* SAL-600: delete confirmation */}
        <DeleteActivityDialog
          activity={deletingActivity}
          open={!!deletingActivity}
          onClose={() => setDeletingActivity(null)}
          onSuccess={() => { setDeletingActivity(null); refresh(); }}
        />

        <CardContent className="flex-1 min-h-0 overflow-y-auto p-0" ref={scrollContainerRef}>
          {/* Full skeleton — only when nothing has loaded yet */}
          {isLoading && pastItems.length === 0 && upcomingItems.length === 0 && (
            <TimelineSkeletonRows count={6} />
          )}

          {/* Empty state */}
          {isEmpty && (
            <div className="flex flex-col items-center justify-center h-32 text-center px-4">
              <p className="text-sm text-muted-foreground">No timeline activities found</p>
            </div>
          )}

          {/* Upcoming zone — dashed connector */}
          {upcomingItems.length > 0 && (
            <div className="relative">
              <div
                className="absolute pointer-events-none"
                style={{
                  left: 23.5,
                  top: 22,
                  bottom: -6,
                  width: 1,
                  zIndex: 1,
                  backgroundImage: "repeating-linear-gradient(to bottom, #575757 0 4px, transparent 4px 9px)",
                }}
              />
              <div className="flex flex-col gap-2.5">
                {upcomingItems.map((item) => renderItem(item))}
              </div>
            </div>
          )}

          {/* Today divider */}
          <div className="relative z-10 flex items-center gap-2.5 px-2 py-3">
            <div className="flex-1" style={{ height: 1.5, background: "#2cb6d0" }} />
            <div
              style={{
                font: "600 10px/14px var(--font-sans, sans-serif)",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: "#6ed0e4",
                background: "#003843",
                borderRadius: 9999,
                padding: "2px 9px",
                whiteSpace: "nowrap",
              }}
            >
              {`Today · ${format(new Date(), "MMM d")}`}
            </div>
            <div className="flex-1" style={{ height: 1.5, background: "#2cb6d0" }} />
          </div>

          {/* Past zone — solid connector */}
          {pastItems.length > 0 && (
            <div className="relative">
              <div
                className="absolute pointer-events-none"
                style={{
                  left: 23.5,
                  top: -6,
                  bottom: 16,
                  width: 1,
                  zIndex: 1,
                  background: "#3d3d3d",
                }}
              />
              <div className="flex flex-col gap-2.5">
                {pastItems.map((item) => renderItem(item))}
              </div>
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
                {emailDetailLoading ? (
                  // SAL-596 (FR-005): loading while the full body is fetched.
                  <div className="flex items-center gap-2 py-6 text-sm text-teams-foreground-muted">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading full email…</span>
                  </div>
                ) : emailDetailError ? (
                  // SAL-596 (FR-006/FR-012): error + retry, with 403/404 specific copy.
                  <div className="py-4 text-sm">
                    <p className="text-teams-foreground-muted">
                      {String(emailDetailErrorObj instanceof Error ? emailDetailErrorObj.message : "") === "403"
                        ? "You don't have access to the full content of this email."
                        : String(emailDetailErrorObj instanceof Error ? emailDetailErrorObj.message : "") === "404"
                        ? "This message is no longer available."
                        : "Couldn't load the full email."}
                    </p>
                    <button
                      type="button"
                      onClick={() => refetchEmailDetail()}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-teams-primary hover:underline"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Retry
                    </button>
                  </div>
                ) : (() => {
                  // SAL-596: prefer the fetched detail body, but fall back to the
                  // full body already present in the F9F0A1B2 list payload (Graph
                  // emails carry no activity GUID, so no detail fetch runs for them).
                  const fullBody =
                    extractEmailBody(emailDetail) ||
                    extractEmailBody(selectedEmail as Record<string, unknown>);
                  if (!fullBody) {
                    return <p className="text-sm text-teams-foreground-muted py-2">No content available.</p>;
                  }
                  return looksLikeHtml(fullBody) ? (
                    <div
                      className="text-sm text-teams-foreground break-words leading-relaxed [&_a]:text-teams-primary [&_a]:underline [&_img]:max-w-full"
                      dangerouslySetInnerHTML={{ __html: sanitizeEmailHtml(fullBody) }}
                    />
                  ) : (
                    <p className="text-sm text-teams-foreground whitespace-pre-wrap break-words leading-relaxed">
                      {fullBody}
                    </p>
                  );
                })()}
              </div>
              {Array.isArray(selectedEmail.replies) && selectedEmail.replies.length > 0 && (
                <div className="border-t border-teams-border pt-3">
                  <p className="text-xs font-medium text-teams-foreground-muted mb-2">
                    {selectedEmail.replies.length} {selectedEmail.replies.length === 1 ? "reply" : "replies"}
                  </p>
                  {selectedEmail.replies.map((reply, idx) => (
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

      {selectedMeeting && (
        <MeetingDetailsPopup
          meeting={selectedMeeting as any}
          isOpen={!!selectedMeeting}
          onClose={() => setSelectedMeeting(null)}
        />
      )}

      {/* Timeline note detail modal — shows full activity content without truncation */}
      <Dialog open={!!selectedInteraction} onOpenChange={(open) => { if (!open) setSelectedInteraction(null); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-sm font-semibold flex items-center gap-2 pr-8">
              {selectedInteraction && (() => {
                const { Icon, color, label } = getInteractionDetails(selectedInteraction.payload.interactionType);
                return (
                  <>
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: `${color}20` }}
                    >
                      <Icon style={{ color, fontSize: 14 }} />
                    </span>
                    {label}
                  </>
                );
              })()}
            </DialogTitle>
          </DialogHeader>
          {selectedInteraction && (() => {
            const { payload, timestamp } = selectedInteraction;
            const stripTypePrefix = (text: string) => {
              const colonIdx = text.indexOf(': ');
              return colonIdx !== -1 ? text.slice(colonIdx + 2).trim() : text;
            };
            const rawEntry = payload.raw || {};
            const fullText =
              (typeof rawEntry.note === 'string' && (rawEntry.note as string).trim()) ||
              (typeof rawEntry.body === 'string' && (rawEntry.body as string).trim()) ||
              (payload.activity?.note && payload.activity.note.trim()) ||
              payload.activityText || "";
            const bodyText = stripTypePrefix(fullText) || fullText;
            const subject = isSubjectType(payload.interactionType) ? getSubject(payload) : '';
            const isTask = payload.interactionType?.toLowerCase().replace(/\s+/g, "") === "task";
            const meta = (payload.activity?.metadata || {}) as Record<string, unknown>;
            const raw = (payload.raw || {}) as Record<string, unknown>;
            const formatDueDateLocal = (iso: unknown): string | null => {
              if (typeof iso !== "string" || !iso) return null;
              const d = new Date(iso);
              if (isNaN(d.getTime())) return null;
              return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
            };
            const dueDate = isTask ? formatDueDateLocal(meta.dueDate ?? raw.dueDate ?? raw.due_date) : null;
            const isCompleted = isTask && (meta.isCompleted === true || raw.isCompleted === true || raw.is_completed === true);
            const noteText = typeof raw.note === 'string' ? (raw.note as string).trim() : '';
            return (
              <div className="space-y-3 pt-1">
                <p className="text-xs text-teams-foreground-muted">{formatRelativeTime(timestamp)}</p>
                {subject ? (
                  <>
                    <p className={`text-sm font-medium text-foreground break-words leading-snug ${isCompleted ? "line-through opacity-70" : ""}`}>
                      {subject}
                    </p>
                    {noteText && (
                      <p className="text-sm text-teams-foreground-muted whitespace-pre-wrap break-words leading-relaxed">
                        {noteText}
                      </p>
                    )}
                  </>
                ) : (
                  bodyText ? (
                    <p className={`text-sm text-foreground whitespace-pre-wrap break-words leading-relaxed ${isCompleted ? "line-through opacity-70" : ""}`}>
                      {bodyText}
                    </p>
                  ) : null
                )}
                {(dueDate || isCompleted) && (
                  <div className="flex items-center gap-3 text-xs text-teams-foreground-muted border-t border-teams-border pt-2">
                    {dueDate && <span>Due: {dueDate}</span>}
                    {isCompleted && <span className="text-green-600">✓ Completed</span>}
                  </div>
                )}
                {payload.sourceLabel && (
                  <p className="text-xs text-teams-foreground-muted border-t border-teams-border pt-2">{payload.sourceLabel}</p>
                )}
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </>
  );
}
