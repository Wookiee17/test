import { useCallback, useEffect, useState } from "react";
import { Award } from "lucide-react";
import type { SimilarWonDeal, SimilarWonDealsResponse } from "@/types/index";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface SimilarWonDealsCardProps {
  domain: string | null;
  className?: string;
}

function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return "";
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}k`;
  return `$${amount}`;
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return dateStr;
  }
}

function DealRow({ deal }: { deal: SimilarWonDeal }) {
  const wonDate = deal.won_date || deal.close_date;

  return (
    <div className="py-3 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <Award className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
          <span className="text-sm font-medium text-teams-foreground truncate">{deal.name || "Unnamed Deal"}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {deal.amount != null && (
            <span className="text-sm font-semibold text-teams-foreground">
              {formatCurrency(deal.amount)}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-teams-foreground-muted pl-5">
        {wonDate && (
          <span>
            <span className="font-medium text-teams-foreground">Won:</span>{" "}
            {formatDate(wonDate)}
          </span>
        )}
        {deal.closed_won_reason && (
          <span className="max-w-[240px] truncate" title={deal.closed_won_reason}>
            <span className="font-medium text-teams-foreground">Reason:</span>{" "}
            {deal.closed_won_reason}
          </span>
        )}
        {deal.competitor && (
          <span>
            <span className="font-medium text-teams-foreground">Beat:</span>{" "}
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
    </div>
  );
}

function EmptyState({ message = "No similar won deals found." }: { message?: string }) {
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
      <button onClick={onRetry} className="text-xs text-teams-accent hover:underline">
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

export function SimilarWonDealsCard({ domain, className }: SimilarWonDealsCardProps) {
  const [deals, setDeals] = useState<SimilarWonDeal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDeals = useCallback(async () => {
    if (!domain) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: "10" });
      params.set("domain", domain);
      const url = `${API_BASE_URL}/api/di/deals/${API_ENDPOINTS.DI_SIMILAR_WON_DEALS}?${params.toString()}`;
      const res = await fetch(url, {
        method: "GET",
        headers: { authToken: localStorage.getItem("authToken") || "" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: SimilarWonDealsResponse = await res.json();
      const allDeals = [...(json.byIndustry ?? []), ...(json.bySize ?? [])];
      setDeals(allDeals);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load similar won deals");
    } finally {
      setLoading(false);
    }
  }, [domain]);

  useEffect(() => {
    fetchDeals();
  }, [fetchDeals]);

  return (
    <div className={cn("border border-teams-divider rounded-lg overflow-hidden bg-card", className)}>
      <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 shrink-0">
          <Award className="w-4 h-4 text-teams-icon-DEFAULT shrink-0" />
          <h2 className="text-xs font-semibold whitespace-nowrap">Similar Won Deals</h2>
        </div>
        {!loading && deals.length > 0 && (
          <span className="text-xs font-medium bg-muted text-muted-foreground rounded-full px-2 py-0.5 min-w-[1.25rem] text-center">
            {deals.length}
          </span>
        )}
      </div>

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
              <DealRow key={idx} deal={deal} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
