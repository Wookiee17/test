import { useState, useEffect, useCallback } from "react";
import { AlertTriangle, TrendingDown } from "lucide-react";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import { handleAuthFailure } from "@/utils/authUtils";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────

export interface SimilarLostDeal {
  id?: string;
  name: string;
  amount?: number | null;
  stage?: string | null;
  pipeline?: string | null;
  industry?: string | null;
  closeddate?: string | null;
  description?: string | null;
  crmdealid?: string | null;
  crmcompanyid?: string | null;
  company_type?: string | null;
  country?: string | null;
  days_to_close?: string | null;
  closed_lost_reason?: string | null;
  ownerid?: string | null;
  createddate?: string | null;
  createdate?: string | null;
  matchType?: "industry" | "size";
}

interface SimilarLostDealsMatchedBy {
  industry?: string;
  employeeCount?: number | null;
  industryCompaniesMatched?: number;
  sizeCompaniesMatched?: number;
}

interface SimilarLostDealsResponse {
  byIndustry: SimilarLostDeal[];
  bySize: SimilarLostDeal[];
  matchedBy?: SimilarLostDealsMatchedBy;
}

interface SimilarLostDealsCardProps {
  dealId: string;
  domain?: string | null;
  className?: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return "—";
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}k`;
  return `$${amount}`;
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return dateStr;
  }
}

// ── Component ─────────────────────────────────────────────────────────────────

export function SimilarLostDealsCard({ dealId, domain, className }: SimilarLostDealsCardProps) {
  const [deals, setDeals] = useState<SimilarLostDeal[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDeals = useCallback(async () => {
    if (!domain) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: "10" });
      if (domain) params.set("domain", domain);
      const url = `${API_BASE_URL}/api/di/deals/${API_ENDPOINTS.DI_SIMILAR_LOST_DEALS}?${params.toString()}`;
      const res = await fetch(url, {
        method: "GET",
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (res.status === 401) {
        handleAuthFailure();
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: SimilarLostDealsResponse = await res.json();
      const isLost = (d: SimilarLostDeal) => d.stage?.toLowerCase().includes("lost");
      const industryDeals = (json.byIndustry ?? []).filter(isLost).map((d) => ({ ...d, matchType: "industry" as const }));
      const sizeDeals = (json.bySize ?? []).filter(isLost).map((d) => ({ ...d, matchType: "size" as const }));
      setDeals([...industryDeals, ...sizeDeals]);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load similar lost deals");
    } finally {
      setLoading(false);
    }
  }, [domain]);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  return (
    <div className={cn("border border-teams-divider rounded-lg overflow-hidden bg-card", className)}>
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 shrink-0">
          <TrendingDown className="w-4 h-4 text-teams-icon-DEFAULT shrink-0" />
          <h2 className="text-xs font-semibold whitespace-nowrap">
            Similar Lost Deals
          </h2>
        </div>
        {!loading && deals.length > 0 && (
          <span className="text-xs font-medium bg-muted text-muted-foreground rounded-full px-2 py-0.5 min-w-[1.25rem] text-center">
            {deals.length}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="px-4 pb-4">
        {loading ? (
          <LoadingSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchDeals} />
        ) : !domain ? (
          <EmptyState message="No company domain available to find similar deals." />
        ) : deals.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="divide-y divide-teams-divider">
            {deals.map((deal, idx) => (
              <DealRow key={deal.id ?? idx} deal={deal} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function DealRow({ deal }: { deal: SimilarLostDeal }) {
  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
          <span className="text-sm font-medium text-teams-foreground truncate">{deal.name}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {deal.amount != null && (
            <span className="text-sm font-semibold text-teams-foreground">
              {formatCurrency(deal.amount)}
            </span>
          )}
          {deal.matchType === "size" && (
            <span className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-1.5 py-0.5 rounded">
              by size
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-teams-foreground-muted pl-5">
        {deal.closeddate && (
          <span>
            <span className="font-medium text-teams-foreground">Lost:</span>{" "}
            {formatDate(deal.closeddate)}
          </span>
        )}
        {deal.days_to_close && (
          <span>
            <span className="font-medium text-teams-foreground">Days to close:</span>{" "}
            {deal.days_to_close}
          </span>
        )}
        {deal.closed_lost_reason && (
          <span className="max-w-[240px] truncate" title={deal.closed_lost_reason}>
            <span className="font-medium text-teams-foreground">Reason:</span>{" "}
            {deal.closed_lost_reason}
          </span>
        )}
        {deal.industry && (
          <span>
            <span className="font-medium text-teams-foreground">Industry:</span>{" "}
            {deal.industry}
          </span>
        )}
        {deal.country && (
          <span>
            <span className="font-medium text-teams-foreground">Country:</span>{" "}
            {deal.country}
          </span>
        )}
      </div>
    </div>
  );
}

function EmptyState({ message = "No similar lost deals found." }: { message?: string }) {
  return (
    <div className="py-6 text-center text-sm text-teams-foreground-muted">
      {message}
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="py-4 text-center space-y-2">
      <p className="text-sm text-destructive">{message}</p>
      <button
        onClick={onRetry}
        className="text-xs text-teams-accent hover:underline"
      >
        Try again
      </button>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="py-2">
          <div className="flex justify-between mb-2">
            <div className="h-3.5 bg-teams-bg-secondary rounded w-2/3" />
            <div className="h-3.5 bg-teams-bg-secondary rounded w-16" />
          </div>
          <div className="flex gap-3">
            <div className="h-3 bg-teams-bg-secondary rounded w-24" />
            <div className="h-3 bg-teams-bg-secondary rounded w-32" />
          </div>
        </div>
      ))}
    </div>
  );
}
