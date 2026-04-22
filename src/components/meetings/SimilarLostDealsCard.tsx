import { useState, useEffect, useCallback } from "react";
import { ExternalLink, AlertTriangle, RefreshCw, TrendingDown } from "lucide-react";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import { handleAuthFailure } from "@/utils/authUtils";
import { cn } from "@/lib/utils";

// ── Types ─────────────────────────────────────────────────────────────────────

interface SimilarLostDealSeller {
  name: string;
  email?: string;
}

interface SimilarLostDealContact {
  name: string;
  title?: string;
}

export interface SimilarLostDeal {
  id?: string;
  name: string;
  amount?: number | null;
  industry?: string | null;
  close_date?: string | null;
  loss_date?: string | null;
  closed_lost_reason?: string | null;
  competitor?: string | null;
  crm_url?: string | null;
  crm_link?: string | null;
  sellers?: SimilarLostDealSeller[];
  contacts?: SimilarLostDealContact[];
}

interface SimilarLostDealsMatchedBy {
  industry?: string;
  employeeCount?: number;
  companiesMatched?: number;
}

interface SimilarLostDealsResponse {
  deals: SimilarLostDeal[];
  total: number;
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
  const [matchedBy, setMatchedBy] = useState<SimilarLostDealsMatchedBy | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDeals = useCallback(async () => {
    if (!dealId) return;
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
      setDeals(json.deals ?? []);
      setMatchedBy(json.matchedBy ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load similar lost deals");
    } finally {
      setLoading(false);
    }
  }, [dealId, domain]);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  return (
    <div className={cn("border border-teams-divider rounded-lg overflow-hidden bg-card", className)}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-teams-divider bg-amber-50 dark:bg-amber-950/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingDown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span className="text-sm font-semibold text-amber-800 dark:text-amber-300">
            Similar Lost Deals
          </span>
          {!loading && deals.length > 0 && (
            <span className="text-xs text-amber-600 dark:text-amber-400">({deals.length})</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {matchedBy && (
            <span className="text-xs text-teams-foreground-muted">
              {[
                matchedBy.industry,
                matchedBy.employeeCount ? `${matchedBy.employeeCount} employees` : null,
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          )}
          <button
            onClick={fetchDeals}
            disabled={loading}
            className="p-1 rounded hover:bg-amber-100 dark:hover:bg-amber-900/30 text-amber-600 dark:text-amber-400 disabled:opacity-40"
            title="Refresh"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="px-4 py-3">
        {loading ? (
          <LoadingSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchDeals} />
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
  const lossDate = deal.loss_date || deal.close_date;
  const crmUrl = deal.crm_url || deal.crm_link;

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
          {crmUrl && (
            <a
              href={crmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-teams-accent hover:text-teams-accent/80"
              title="Open in CRM"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-teams-foreground-muted pl-5">
        {lossDate && (
          <span>
            <span className="font-medium text-teams-foreground">Lost:</span>{" "}
            {formatDate(lossDate)}
          </span>
        )}
        {deal.closed_lost_reason && (
          <span className="max-w-[240px] truncate" title={deal.closed_lost_reason}>
            <span className="font-medium text-teams-foreground">Reason:</span>{" "}
            {deal.closed_lost_reason}
          </span>
        )}
        {deal.competitor && (
          <span>
            <span className="font-medium text-teams-foreground">Lost to:</span>{" "}
            {deal.competitor}
          </span>
        )}
        {deal.industry && (
          <span>
            <span className="font-medium text-teams-foreground">Industry:</span>{" "}
            {deal.industry}
          </span>
        )}
      </div>

      {deal.sellers && deal.sellers.length > 0 && (
        <div className="text-xs text-teams-foreground-muted pl-5 mt-1">
          <span className="font-medium text-teams-foreground">Sellers:</span>{" "}
          {deal.sellers.map((s) => s.name).join(", ")}
        </div>
      )}

      {deal.contacts && deal.contacts.length > 0 && (
        <div className="text-xs text-teams-foreground-muted pl-5 mt-0.5">
          <span className="font-medium text-teams-foreground">Contacts:</span>{" "}
          {deal.contacts.map((c) => (c.title ? `${c.name} (${c.title})` : c.name)).join(", ")}
        </div>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="py-6 text-center text-sm text-teams-foreground-muted">
      No similar lost deals found.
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
