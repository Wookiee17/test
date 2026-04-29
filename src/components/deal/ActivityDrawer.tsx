import React, { useState, useEffect, useRef } from "react";
import { Send, Inbox, MessageSquare, CalendarIcon, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ActivityDrawerSelection, ActivityType, ContactTimelineItem } from "@/types";
import { useActivityDrawerData } from "./hooks/useActivityDrawerData";
import { cn, API_BASE_URL } from "@/lib/utils";

function stripHtml(html: string): string {
  try {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return (doc.body.textContent || "").replace(/\s+/g, " ").trim();
  } catch {
    return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
}

const ACTIVITY_LABELS: Record<ActivityType, string> = {
  "email-sent": "Emails Sent",
  "email-received": "Emails Received",
  "dm": "Direct Messages",
  "meetings": "Meetings",
};

function ActivityIcon({ type, className }: { type: ActivityType; className?: string }) {
  switch (type) {
    case "email-sent":
      return <Send className={cn("w-3.5 h-3.5 text-blue-500", className)} />;
    case "email-received":
      return <Inbox className={cn("w-3.5 h-3.5 text-amber-500", className)} />;
    case "dm":
      return <MessageSquare className={cn("w-3.5 h-3.5 text-purple-500", className)} />;
    case "meetings":
      return <CalendarIcon className={cn("w-3.5 h-3.5 text-orange-400", className)} />;
  }
}

function formatTimestamp(ts: number): string {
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

function TimelineList({ items, onItemClick }: TimelineListProps) {
  return (
    <div className="space-y-0">
      {items.map((item, idx) => (
        <div
          key={item.id}
          className={cn("flex gap-3", onItemClick && "cursor-pointer group")}
          onClick={() => onItemClick?.(item)}
        >
          <div className="flex flex-col items-center">
            <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 group-hover:bg-muted/80">
              <ActivityIcon type={item.type} />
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

function ItemDetailModal({ item, label, onClose }: ItemDetailModalProps) {
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    if (!item) { setDetail(null); return; }
    if (item.source === undefined || item.typeEnum === undefined) return;

    setDetailLoading(true);
    setDetail(null);
    const authToken = localStorage.getItem("authToken") || "";
    fetch(`${API_BASE_URL}/CCE0B007/${item.source}/${item.typeEnum}/${item.id}`, {
      headers: { authToken },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => setDetail(data))
      .catch(() => setDetail(null))
      .finally(() => setDetailLoading(false));
  }, [item?.id, item?.source, item?.typeEnum]);

  if (!item) return null;

  const fromName = (detail?.fromName as string) || item.fromName;
  const rawBody = (detail?.body as string) || (detail?.bodyPreview as string) || item.preview;
  const body = rawBody ? stripHtml(rawBody) : undefined;
  const link = (detail?.link as string) || item.link;

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl h-[80vh] max-h-[90vh] p-0 overflow-hidden flex flex-col">
        <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
              <ActivityIcon type={item.type} />
            </div>
            <div className="flex-1 min-w-0">
              <DialogTitle className="text-sm font-semibold leading-snug">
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
              {fromName && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">From</p>
                  <p className="text-sm">{fromName}</p>
                </div>
              )}
              {body && (
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Preview</p>
                  <p className="text-sm text-teams-foreground whitespace-pre-wrap">{body}</p>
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
              {!fromName && !body && !link && (
                <p className="text-sm text-muted-foreground">No additional details available.</p>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ActivityDrawerProps {
  selection: ActivityDrawerSelection | null;
  onClose: () => void;
  dealId: string;
}

export function ActivityDrawer({ selection, onClose, dealId }: ActivityDrawerProps) {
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
      {/* Full-height inline sidebar */}
      <div className="flex flex-col h-full w-[300px] border-l border-border bg-muted/30 animate-in slide-in-from-right duration-300 flex-shrink-0">
        {/* Header */}
        <div className="p-3 border-b border-border flex items-center justify-between flex-shrink-0">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{selection?.contactName}</p>
            {selection && (
              <p className="text-xs text-muted-foreground">{label}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="ml-2 opacity-70 hover:opacity-100 transition-opacity flex-shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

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
      </div>

      {/* Item detail modal */}
      <ItemDetailModal
        item={selectedItem}
        label={label}
        onClose={() => setSelectedItem(null)}
      />
    </>
  );
}
