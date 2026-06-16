import React, { useEffect, useRef } from "react";
import { Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import CardActions from "@/components/ui/CardActions";
import { useContactCompanies } from "../hooks/useContactCompanies";
import type { ContactAssociatedCompany } from "@/types";

interface ContactCompaniesCardProps {
  contactId: string;
  onCompanyClick?: (companyId: string, companyName: string) => void;
  onLoadingComplete?: (data: ContactAssociatedCompany[]) => void;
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

interface CompanyRowProps {
  company: ContactAssociatedCompany;
  onClick?: (companyId: string, companyName: string) => void;
}

function CompanyRow({ company, onClick }: CompanyRowProps) {
  return (
    <div
      role="listitem"
      tabIndex={0}
      className="p-3 bg-teams-card hover:bg-teams-card-hover transition-colors rounded-md border border-teams-divider cursor-pointer"
      onClick={() => onClick?.(company.companyId, company.companyName)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.(company.companyId, company.companyName);
        }
      }}
    >
      <div className="flex-1 min-w-0">
        <p className="font-medium text-teams-foreground text-sm line-clamp-1">
          {company.companyName}
        </p>
        {company.domain && (
          <p className="text-xs text-teams-foreground-muted mt-0.5 line-clamp-1">
            {company.domain}
          </p>
        )}
      </div>
      {(company.role || formatAssociatedAt(company.associatedAt)) && (
        <div className="flex items-center justify-between mt-2 text-xs text-teams-foreground-muted">
          <span>{company.role ?? ""}</span>
          <span>{formatAssociatedAt(company.associatedAt)}</span>
        </div>
      )}
    </div>
  );
}

export default function ContactCompaniesCard({
  contactId,
  onCompanyClick,
  onLoadingComplete,
  onLoadingError,
}: ContactCompaniesCardProps) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const onLoadingCompleteRef = useRef(onLoadingComplete);
  const onLoadingErrorRef = useRef(onLoadingError);
  onLoadingCompleteRef.current = onLoadingComplete;
  onLoadingErrorRef.current = onLoadingError;

  const {
    companies,
    totalCount,
    hasNextPage,
    isLoading,
    isFetchingMore,
    error,
    loadMore,
  } = useContactCompanies(contactId);

  // Notify parent when initial load completes
  useEffect(() => {
    if (!isLoading && !error) {
      onLoadingCompleteRef.current?.(companies);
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
          <Building2 className="w-5 h-5 mr-2 text-teams-primary" />
          Associated Companies{!isLoading && totalCount > 0 ? ` (${totalCount})` : ""}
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
      {!isLoading && !error && companies.length === 0 && (
        <p className="text-xs text-teams-foreground-muted text-center py-4">
          No companies associated with this contact
        </p>
      )}

      {/* Company list */}
      {!isLoading && !error && companies.length > 0 && (
        <div role="list" aria-label="Associated companies" className="space-y-2">
          {companies.map((company) => (
            <CompanyRow
              key={company.companyId}
              company={company}
              onClick={onCompanyClick}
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

      <CardActions cardName="Associated Companies" />
    </div>
  );
}
