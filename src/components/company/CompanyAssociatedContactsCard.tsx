import React, { useEffect, useRef } from "react";
import { Users, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import CardActions from "@/components/ui/CardActions";
import { useCompanyAssociatedContacts } from "./hooks/useCompanyAssociatedContacts";
import type { CompanyAssociatedContact } from "@/types";

interface CompanyAssociatedContactsCardProps {
  companyId: string;
  onContactClick?: (
    contactId: string,
    name: string,
    email?: string,
    linkedin?: string
  ) => void;
  onLoadingComplete?: (data: CompanyAssociatedContact[]) => void;
  onLoadingError?: (err: Error) => void;
}

interface ContactRowProps {
  contact: CompanyAssociatedContact;
  onClick?: (
    contactId: string,
    name: string,
    email?: string,
    linkedin?: string
  ) => void;
}

function ContactRow({ contact, onClick }: ContactRowProps) {
  // Rows without a real contactId are non-interactive (no broken tab opened).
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
        {/* External-domain badge — every row is a cross-domain stakeholder (FR-013) */}
        <span
          className="flex-shrink-0 inline-flex items-center gap-1 text-[10px] font-medium text-teams-foreground-muted bg-teams-divider/40 rounded px-1.5 py-0.5"
          title="External domain — does not match the company domain"
        >
          <ExternalLink className="w-3 h-3" />
          External
        </span>
      </div>
      {contact.email && (
        <p className="text-xs text-teams-foreground-muted mt-0.5 line-clamp-1">
          {contact.email}
        </p>
      )}
      <p className="text-xs text-teams-foreground-muted mt-1">
        {contact.jobTitle ?? "—"}
      </p>
    </div>
  );
}

export default function CompanyAssociatedContactsCard({
  companyId,
  onContactClick,
  onLoadingComplete,
  onLoadingError,
}: CompanyAssociatedContactsCardProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onLoadingCompleteRef = useRef(onLoadingComplete);
  const onLoadingErrorRef = useRef(onLoadingError);
  onLoadingCompleteRef.current = onLoadingComplete;
  onLoadingErrorRef.current = onLoadingError;

  const {
    contacts,
    totalCount,
    hasNextPage,
    isLoading,
    isFetchingMore,
    error,
    loadMore,
  } = useCompanyAssociatedContacts(companyId);

  // Notify parent when initial load completes / errors
  useEffect(() => {
    if (!isLoading && !error) {
      onLoadingCompleteRef.current?.(contacts);
    }
  }, [isLoading, error]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!isLoading && error) {
      onLoadingErrorRef.current?.(new Error(error));
    }
  }, [isLoading, error]);

  // IntersectionObserver for infinite scroll
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, loadMore]);

  return (
    <div className="bg-teams rounded-lg shadow-md p-4 mb-4 border border-teams-divider">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xs font-semibold flex items-center">
          <Users className="w-5 h-5 mr-2 text-teams-primary" />
          Associated Contacts{!isLoading && totalCount > 0 ? ` (${totalCount})` : ""}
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
        <div className="text-center py-4">
          <p className="text-xs text-red-500 mb-2">{error}</p>
          <button
            className="text-xs text-teams-link hover:text-teams-link-hover font-medium"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !error && contacts.length === 0 && (
        <p className="text-xs text-teams-foreground-muted text-center py-4">
          No associated contacts for this company
        </p>
      )}

      {/* Contact list */}
      {!isLoading && !error && contacts.length > 0 && (
        <div role="list" aria-label="Associated contacts" className="space-y-2">
          {contacts.map((contact) => (
            <ContactRow
              key={contact.contactId}
              contact={contact}
              onClick={onContactClick}
            />
          ))}

          {/* Infinite scroll sentinel */}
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
