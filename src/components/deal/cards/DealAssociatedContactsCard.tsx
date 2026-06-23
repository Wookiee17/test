import React, { useEffect, useRef } from "react";
import { Users2, User, XCircle } from "lucide-react";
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

const DEFAULT_AVATAR =
  "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2NjYyI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTAgM2MyLjY3IDAgNC44NCAyLjE3IDQuODQgNC44NHYyLjMyQzE2Ljg0IDE0LjgzIDE0LjY3IDE3IDEyIDE3cy00Ljg0LTIuMTctNC44NC00Ljg0VjkuODRDNy4xNiA3LjE3IDkuMzMgNSAxMiA1eiIvPjwvc3ZnPg==";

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
        "p-2 rounded-md transition-colors",
        interactive ? "hover:bg-teams-hover cursor-pointer" : "opacity-90"
      )}
      onClick={open}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          open();
        }
      }}
    >
      <div className="flex items-start">
        <div className="relative w-10 h-10 flex-shrink-0">
          <img
            src={DEFAULT_AVATAR}
            alt={contact.name || "contact"}
            className="rounded-full object-cover w-full h-full bg-teams-hover"
          />
        </div>
        <div className="ml-3 min-w-0 flex-1">
          <h3 className="text-xs font-medium text-teams-foreground truncate">
            {contact.name || "no name"}
          </h3>
          {contact.jobTitle && (
            <p className="text-xs text-muted-foreground truncate">
              {contact.jobTitle}
            </p>
          )}
          {contact.email && (
            <p className="text-xs text-muted-foreground truncate">
              {contact.email}
            </p>
          )}
        </div>
      </div>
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
    <div className="bg-teams-secondary p-3 rounded-lg border border-teams-border shadow-md mb-3">
      <h2 className="text-xs font-semibold mb-2 flex items-center text-teams-foreground">
        <Users2 className="w-4 h-4 mr-2 text-teams-accent" />
        Associated Contacts
        {!isLoading && totalCount > 0 ? ` (${totalCount})` : ""}
      </h2>

      {isLoading && (
        <div className="flex flex-col space-y-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {!isLoading && error && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground p-2">
          <XCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!isLoading && !error && contacts.length === 0 && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground p-2">
          <User className="w-4 h-4 flex-shrink-0" />
          <span>No contacts associated with this deal.</span>
        </div>
      )}

      {!isLoading && !error && contacts.length > 0 && (
        <div
          ref={scrollContainerRef}
          role="list"
          aria-label="Associated contacts"
          className="flex flex-col space-y-2 max-h-[240px] overflow-y-auto pr-1"
        >
          {contacts.map((contact) => (
            <ContactRow
              key={contact.contactId}
              contact={contact}
              onClick={onContactClick}
            />
          ))}

          {hasNextPage && (
            <div ref={sentinelRef} className="h-1" aria-hidden="true" />
          )}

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
