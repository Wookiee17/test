import React, { useState, useEffect, useRef } from "react";
import {
  Mail20Regular,
  Chat20Regular,
  CalendarLtr20Regular,
  Call20Regular,
  TaskListSquareLtr20Regular,
  Note20Regular,
} from "@fluentui/react-icons";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ActivityDrawerSelection, ActivityType, ContactTimelineItem } from "@/types";
import { useActivityDrawerData } from "./hooks/useActivityDrawerData";
import { cn, API_BASE_URL } from "@/lib/utils";

function getInitials(name: string): string {
  if (!name) return "?";
  if (name.includes("@")) name = name.split("@")[0];
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function getAvatarColor(name: string): string {
  const colors = ["bg-blue-500","bg-green-500","bg-yellow-500","bg-red-500","bg-purple-500","bg-pink-500","bg-indigo-500","bg-teal-500"];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return colors[Math.abs(hash) % colors.length];
}

function stripHtml(html: string): string {
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  } catch {
    return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
}

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  "email-sent": "Emails Sent",
  "email-received": "Emails Received",
  "dm": "Direct Messages",
  "meetings": "Meetings",
  "calls": "Calls",
  "tasks": "Tasks",
  "notes": "Notes",
};

export function ActivityIcon({ type, typeEnum, className }: { type: ActivityType; typeEnum?: number; className?: string }) {
  const style = { fontSize: 14 };
  switch (type) {
    case "email-sent":
      return <Mail20Regular className={className} style={{ ...style, color: "#EF4444" }} />;
    case "email-received":
      return <Mail20Regular className={className} style={{ ...style, color: "#EF4444" }} />;
    case "dm":
      return <Chat20Regular className={className} style={{ ...style, color: "#444791" }} />;
    case "meetings":
      return <CalendarLtr20Regular className={className} style={{ ...style, color: "#8B5CF6" }} />;
    case "calls":
      return <Call20Regular className={className} style={{ ...style, color: "#EC4899" }} />;
    case "tasks":
      return <TaskListSquareLtr20Regular className={className} style={{ ...style, color: "#22C55E" }} />;
    case "notes":
      return <Note20Regular className={className} style={{ ...style, color: "#0EA5E9" }} />;
  }
}

export function formatTimestamp(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface TimelineListProps {
  items: ContactTimelineItem[];
  onItemClick?: (item: ContactTimelineItem) => void;
}

export function TimelineList({ items, onItemClick }: TimelineListProps) {
  return (
    <div className="space-y-0">
      {items.map((item, idx) => (
        <div
          key={item.id}
          className={cn("flex gap-3 group", onItemClick && "cursor-pointer")}
          onClick={() => onItemClick?.(item)}
        >
          <div className="flex flex-col items-center">
            <div className="relative w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-muted/80">
              <ActivityIcon type={item.type} typeEnum={item.typeEnum} />
              {!!item.providerId && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-background border border-border flex items-center justify-center overflow-hidden">
                  <img
                    src={`https://wcst01.blob.core.windows.net/provider/${item.providerId}.png`}
                    alt="provider"
                    className="w-3 h-3 object-contain"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
                  />
                </div>
              )}
            </div>
            {idx < items.length - 1 && (
              <div className="w-px flex-1 bg-border mt-1 mb-1" />
            )}
          </div>
          <div className="pb-4 flex-1 min-w-0">
            <p className="text-xs text-muted-foreground">{formatTimestamp(item.timestamp)}</p>
            {item.subject && (
              <p className={cn("text-xs font-medium mt-0.5 line-clamp-1", onItemClick && "group-hover:text-teams-accent transition-colors")}>
                {item.subject}
              </p>
            )}
            {item.preview && (
              <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{stripHtml(item.preview)}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

interface ItemDetailModalProps {
  item: ContactTimelineItem | null;
  label: string;
  onClose: () => void;
}

export function ItemDetailModal({ item, label, onClose }: ItemDetailModalProps) {
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (!item) { setDetail(null); return; }
    if (item.source === undefined || item.typeEnum === undefined) return;

    setDetailLoading(true);
    setDetail(null);
    const authToken = localStorage.getItem("authToken") || "";
    const SOURCE_NAMES: Record<number, string> = { 0: "Provider", 1: "CRM", 2: "DM", 3: "Event" };
    const TYPE_NAMES: Record<number, string> = { 0: "Email", 1: "Dm", 2: "Call", 3: "Meeting", 4: "Task", 5: "Note", 6: "VoiceNote", 7: "VideoNote" };
    const sourceName = SOURCE_NAMES[item.source!] ?? item.source;
    const typeName = TYPE_NAMES[item.typeEnum!] ?? item.typeEnum;
    fetch(`${API_BASE_URL}/CCE0B007/${sourceName}/${typeName}/${item.id}`, {
      headers: { authToken },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => setDetail(data))
      .catch(() => setDetail(null))
      .finally(() => setDetailLoading(false));
  }, [item?.id, item?.source, item?.typeEnum]);

  if (!item) return null;

  const fromName = (detail?.from as string) || (detail?.fromName as string) || item.fromName;
  const toList = (detail?.to as string[]) || [];
  const ccList = (detail?.cc as string[]) || [];
  const attendees = (detail?.attendees as { name?: string; email: string; isUser?: boolean }[]) || [];
  const rawBody = (detail?.body as string) || (detail?.bodyPreview as string) || item.preview;
  const body = rawBody ? stripHtml(rawBody) : undefined;
  const link = (detail?.link as string) || item.link;

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl h-[80vh] max-h-[90vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
              <ActivityIcon type={item.type} typeEnum={item.typeEnum} />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-sm font-semibold leading-snug break-words">
                {item.subject || label}
              </DialogTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className="text-[10px] px-2 py-0">
                  {label}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {formatTimestamp(item.timestamp)}
                </span>
              </div>
            </div>
          </div>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {detailLoading && (
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          )}
          {!detailLoading && (
            <>
              {[
                { label: "From", emails: fromName ? [fromName] : [] },
                { label: "To", emails: toList },
                { label: "CC", emails: ccList },
              ].filter(g => g.emails.length > 0).map(({ label, emails }) => (
                <div key={label}>
                  <p className="text-xs text-muted-foreground mb-2">{label}</p>
                  <div className="space-y-2">
                    {emails.map((email, i) => (
                      <div key={i} className="flex items-center space-x-3 p-1 rounded-md hover:bg-muted/50 transition-colors">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${getAvatarColor(email)}`}>
                          <span style={{ color: "#fff", fontSize: "11px", fontWeight: 600 }}>{getInitials(email)}</span>
                        </div>
                        <p className="text-xs font-medium truncate">{email}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {attendees.length > 0 && (
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Attendees</p>
                  <div className="space-y-2">
                    {attendees.map((a, i) => {
                      const displayName = a.name || a.email || "Unknown";
                      return (
                        <div key={i} className="flex items-start space-x-3 p-1 rounded-md hover:bg-muted/50 transition-colors">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${getAvatarColor(displayName)}`}>
                            <span style={{ color: "#fff", fontSize: "11px", fontWeight: 600 }}>{getInitials(displayName)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="text-xs font-medium truncate">{a.name || a.email}</p>
                              {a.isUser && <span className="text-[10px] text-teams-accent flex-shrink-0">You</span>}
                            </div>
                            {a.name && a.email && (
                              <p className="text-xs text-muted-foreground truncate">{a.email}</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              {body && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Preview</p>
                  <p className="text-sm text-teams-foreground whitespace-pre-wrap break-words overflow-hidden">{body}</p>
                </div>
              )}
              {link && (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-teams-accent hover:underline"
                >
                  Open original →
                </a>
              )}
              {!fromName && toList.length === 0 && ccList.length === 0 && attendees.length === 0 && !body && !link && (
                <p className="text-sm text-muted-foreground">No additional details available.</p>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ActivityModalProps {
  selection: ActivityDrawerSelection | null;
  onClose: () => void;
  dealId: string;
}

export function ActivityModal({ selection, onClose, dealId }: ActivityModalProps) {
  const [selectedItem, setSelectedItem] = useState<ContactTimelineItem | null>(null);
  const { items, isLoading, isLoadingMore, error, hasMore, loadMore } = useActivityDrawerData(selection, dealId);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const label = selection ? ACTIVITY_LABELS[selection.activityType] : "";

  // Infinite scroll via IntersectionObserver
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, loadMore]);

  return (
    <>
      <Dialog open={!!selection} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="max-w-2xl h-[80vh] max-h-[90vh] p-0 flex flex-col overflow-hidden">
          <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
            <DialogTitle className="text-sm font-semibold">{selection?.contactName}</DialogTitle>
            {selection && (
              <p className="text-xs text-muted-foreground">{label}</p>
            )}
          </DialogHeader>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
            {isLoading && (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            )}

            {!isLoading && error && (
              <p className="text-xs text-destructive">{error}</p>
            )}

            {!isLoading && !error && items.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-6">
                No {label.toLowerCase()} recorded yet.
              </p>
            )}

            {!isLoading && !error && items.length > 0 && (
              <>
                <TimelineList items={items} onItemClick={setSelectedItem} />

                {/* Sentinel for infinite scroll */}
                <div ref={sentinelRef} className="py-1" />

                {isLoadingMore && (
                  <div className="space-y-2 pt-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                )}

                {!hasMore && items.length > 0 && (
                  <p className="text-[10px] text-muted-foreground/50 text-center pt-2">
                    All {items.length} items loaded
                  </p>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Item detail modal */}
      <ItemDetailModal
        item={selectedItem}
        label={label}
        onClose={() => setSelectedItem(null)}
      />
    </>
  );
}
