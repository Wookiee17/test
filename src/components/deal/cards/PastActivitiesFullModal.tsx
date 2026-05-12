import { useEffect, useRef, useState } from "react";
import { Clock, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ContactTimelineItem, PastActivitiesContact, PastActivitiesFilter } from "@/types";
import { usePastActivities, MODAL_PAGE_SIZE } from "../hooks/usePastActivities";
import { TimelineList, ItemDetailModal, ACTIVITY_LABELS } from "../ActivityDrawer";
import { ActivityFilterDropdown } from "./ActivityFilterDropdown";

interface PastActivitiesFullModalProps {
  open: boolean;
  onClose: () => void;
  dealId: string;
  contacts: PastActivitiesContact[];
  initialFilter: PastActivitiesFilter;
  onMeetingClick?: (meeting: { id: string; subject?: string }) => void;
}

export function PastActivitiesFullModal({
  open,
  onClose,
  dealId,
  contacts,
  initialFilter,
  onMeetingClick,
}: PastActivitiesFullModalProps) {
  const [filter, setFilter] = useState<PastActivitiesFilter>(initialFilter);
  const [selectedItem, setSelectedItem] = useState<ContactTimelineItem | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Sync filter when modal opens with new initialFilter
  useEffect(() => {
    if (open) setFilter(initialFilter);
  }, [open, initialFilter.contactIds.join(","), initialFilter.activityTypes.join(",")]);

  const contactIds = contacts.map((c) => c.id);
  const { items, isLoading, isLoadingMore, hasMore, loadMore } = usePastActivities(
    dealId,
    contactIds,
    filter,
    MODAL_PAGE_SIZE,
    open
  );

  // Infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  // Active contact name for header (only when exactly one contact selected)
  const activeContact = filter.contactIds.length === 1
    ? contacts.find((c) => c.id === filter.contactIds[0])
    : null;

  const detailLabel = selectedItem
    ? ACTIVITY_LABELS[selectedItem.type] ?? selectedItem.type
    : "";

  return (
    <>
      <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
        <DialogContent className="max-w-2xl h-[80vh] max-h-[90vh] p-0 flex flex-col overflow-hidden [&>button:last-child]:hidden">
          <DialogHeader className="px-6 pt-4 pb-3 border-b flex-shrink-0">
            <div className="flex items-center justify-between gap-3">
              <DialogTitle className="flex items-center gap-2 text-sm font-semibold">
                <Clock className="w-4 h-4 text-teams-accent flex-shrink-0" />
                {activeContact ? `${activeContact.name} — Activities` : "Past Activities"}
              </DialogTitle>
              <div className="flex items-center gap-1">
                <ActivityFilterDropdown
                  contacts={contacts}
                  filter={filter}
                  onChange={setFilter}
                />
                <DialogClose className="flex items-center justify-center h-7 w-7 rounded-md opacity-70 hover:opacity-100 hover:bg-muted transition-opacity">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </DialogClose>
              </div>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto p-4">
            {isLoading && (
              <div className="space-y-3">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-14 w-full" />
                ))}
              </div>
            )}

            {!isLoading && items.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-8">
                No activities match the current filters.
              </p>
            )}

            {!isLoading && items.length > 0 && (
              <>
                <TimelineList
                  items={items}
                  onItemClick={(item) => {
                    if (item.type === "meetings") {
                      if (item.id?.startsWith("CRM:")) return;
                      onClose();
                      onMeetingClick?.({ id: item.id, subject: item.subject });
                    } else {
                      setSelectedItem(item);
                    }
                  }}
                />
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

      <ItemDetailModal
        item={selectedItem}
        label={detailLabel}
        onClose={() => setSelectedItem(null)}
      />
    </>
  );
}
