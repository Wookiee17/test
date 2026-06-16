import React, { useEffect, useRef } from "react";
import { Briefcase } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import CardActions from "@/components/ui/CardActions";
import { useContactDeals } from "../hooks/useContactDeals";
import type { ContactAssociatedDeal } from "@/types";

interface ContactDealsCardProps {
  contactId: string;
  onDealClick?: (dealId: string, dealName?: string) => void;
  onLoadingComplete?: (data: ContactAssociatedDeal[]) => void;
  onLoadingError?: (err: Error) => void;
}

function formatAssociatedAt(dateStr: string | null): string {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

interface DealRowProps {
  deal: ContactAssociatedDeal;
  onClick?: (dealId: string, dealName: string) => void;
}

function DealRow({ deal, onClick }: DealRowProps) {
  return (
    <div
      role="listitem"
      tabIndex={0}
      className="p-3 bg-teams-card hover:bg-teams-card-hover transition-colors rounded-md border border-teams-divider cursor-pointer"
      onClick={() => onClick?.(deal.dealId, deal.dealName)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.(deal.dealId, deal.dealName);
        }
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-medium text-teams-foreground text-sm line-clamp-1">
            {deal.dealName}
          </p>
          <p className="text-xs text-teams-foreground-muted mt-0.5 line-clamp-1">
            {deal.companyName}
          </p>
        </div>
        <span className="shrink-0 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-teams-primary/10 text-teams-primary border border-teams-primary/20">
          {deal.stage}
        </span>
      </div>
      {(deal.role || formatAssociatedAt(deal.associatedAt)) && (
        <div className="flex items-center justify-between mt-2 text-xs text-teams-foreground-muted">
          <span>{deal.role ?? ""}</span>
          <span>{formatAssociatedAt(deal.associatedAt)}</span>
        </div>
      )}
    </div>
  );
}

export default function ContactDealsCard({
  contactId,
  onDealClick,
  onLoadingComplete,
  onLoadingError,
}: ContactDealsCardProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onLoadingCompleteRef = useRef(onLoadingComplete);
  const onLoadingErrorRef = useRef(onLoadingError);
  onLoadingCompleteRef.current = onLoadingComplete;
  onLoadingErrorRef.current = onLoadingError;

  const {
    deals,
    totalCount,
    hasNextPage,
    isLoading,
    isFetchingMore,
    error,
    loadMore,
  } = useContactDeals(contactId);

  // Notify parent when initial load completes
  useEffect(() => {
    if (!isLoading && !error) {
      onLoadingCompleteRef.current?.(deals);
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

  const handleDealClick = (dealId: string, dealName: string) => {
    onDealClick?.(dealId, dealName);
  };

  return (
    <div className="bg-teams rounded-lg shadow-md p-4 mb-4 border border-teams-divider">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xs font-semibold flex items-center">
          <Briefcase className="w-5 h-5 mr-2 text-teams-primary" />
          Deals{!isLoading && totalCount > 0 ? ` (${totalCount})` : ""}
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
      {!isLoading && !error && deals.length === 0 && (
        <p className="text-xs text-teams-foreground-muted text-center py-4">
          No deals associated with this contact
        </p>
      )}

      {/* Deal list */}
      {!isLoading && !error && deals.length > 0 && (
        <div role="list" aria-label="Associated deals" className="space-y-2">
          {deals.map((deal) => (
            <DealRow key={deal.dealId} deal={deal} onClick={handleDealClick} />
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

      <CardActions cardName="Deals" />
    </div>
  );
}
