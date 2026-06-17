import React, { useEffect, useRef } from "react";
import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import CardActions from "@/components/ui/CardActions";
import { useDealAssociatedContacts } from "../hooks/useDealAssociatedContacts";
import type { DealAssociatedContact } from "@/types";

interface DealAssociatedContactsCardProps {
  dealId: string;
  onContactClick?: (
    contactId: string,
    name: string,
    email?: string,
    linkedin?: string
  ) => void;
}

interface ContactRowProps {
  contact: DealAssociatedContact;
  onClick?: (
    contactId: string,
    name: string,
    email?: string,
    linkedin?: string
  ) => void;
}

function ContactRow({ contact, onClick }: ContactRowProps) {
  const interactive = !!contact.contactId && !!onClick;

  const open = () => {
    if (!interactive) return;
    onClick?.(contact.contactId, contact.name, contact.email, contact.linkedin);
  };

  return (
    <div
      role="listitem"
      tabIndex={interactive ? 0 : undefined}
      className={cn(
        "p-3 bg-teams-card transition-colors rounded-md border border-teams-divider",
        interactive ? "hover:bg-teams-card-hover cursor-pointer" : "opacity-90"
      )}
      onClick={open}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          open();
        }
      }}
    >
      <div className="flex items-start justify-between gap-2 min-w-0">
        <p className="font-medium text-teams-foreground text-sm line-clamp-1">
          {contact.name}
        </p>
      </div>
      {contact.email && (
        <p className="text-xs text-teams-foreground-muted mt-0.5 line-clamp-1">
          {contact.email}
        </p>
      )}
      <p className="text-xs text-teams-foreground-muted mt-1">
        {contact.jobTitle || "—"}
      </p>
    </div>
  );
}

export function DealAssociatedContactsCard({
  dealId,
  onContactClick,
}: DealAssociatedContactsCardProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const {
    contacts,
    totalCount,
    hasNextPage,
    isLoading,
    isFetchingMore,
    error,
    loadMore,
  } = useDealAssociatedContacts(dealId);

  // IntersectionObserver scoped to the scroll container so pagination
  // triggers when the sentinel becomes visible inside the card, not the viewport.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    const root = scrollContainerRef.current;
    if (!sentinel || !root || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { root, threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, loadMore]);

  return (
    <div className="bg-teams rounded-lg shadow-md p-4 border border-teams-divider">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xs font-semibold flex items-center">
          <Users className="w-5 h-5 mr-2 text-teams-primary" />
          Associated Contacts
          {!isLoading && totalCount > 0 ? ` (${totalCount})` : ""}
        </h2>
      </div>

      {/* Loading skeleton */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full rounded-md" />
          ))}
        </div>
      )}

      {/* Error state */}
      {!isLoading && error && (
        <p className="text-xs text-red-500 text-center py-4">{error}</p>
      )}

      {/* Empty state */}
      {!isLoading && !error && contacts.length === 0 && (
        <p className="text-xs text-teams-foreground-muted text-center py-4">
          No contacts associated with this deal.
        </p>
      )}

      {/* Contact list — fixed height shows ~3 rows, scrolls internally */}
      {!isLoading && !error && contacts.length > 0 && (
        <div
          ref={scrollContainerRef}
          role="list"
          aria-label="Associated contacts"
          className="space-y-2 max-h-[240px] overflow-y-auto pr-1"
        >
          {contacts.map((contact) => (
            <ContactRow
              key={contact.contactId}
              contact={contact}
              onClick={onContactClick}
            />
          ))}

          {/* Infinite scroll sentinel — observed within scroll container */}
          {hasNextPage && (
            <div ref={sentinelRef} className="h-1" aria-hidden="true" />
          )}

          {/* Fetching more indicator */}
          {isFetchingMore && (
            <div className="flex justify-center py-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-teams-primary" />
            </div>
          )}
        </div>
      )}

      <CardActions cardName="Associated Contacts" />
    </div>
  );
}
