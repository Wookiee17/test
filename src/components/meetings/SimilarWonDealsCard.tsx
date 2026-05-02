import { useEffect, useState } from "react";
import {
  Award,
  DollarSign,
  ExternalLink,
  Loader2,
  Swords,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import type { SimilarWonDeal, SimilarWonDealsResponse } from "@/types/index";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";

interface SimilarWonDealsCardProps {
  domain: string | null;
}

function formatCurrency(amount: number | null | undefined): string {
  if (amount == null) return "—";
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}K`;
  return `$${amount.toLocaleString()}`;
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function DealRow({ deal, index }: { deal: SimilarWonDeal; index: number }) {
  const wonDate = deal.won_date || deal.close_date;
  const seller = deal.owner || (deal.sellers && deal.sellers[0]) || null;
  const crmUrl = deal.crm_url || deal.crmRedirectUrl;

  return (
    <div
      className="p-3 rounded-lg border border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/20 space-y-2"
      key={index}
    >
      {/* Header row: name + CRM link */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Award className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="text-xs font-semibold text-foreground truncate">
            {deal.name || "Unnamed Deal"}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {wonDate && (
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium bg-emerald-100 dark:bg-emerald-900/40 px-1.5 py-0.5 rounded">
              Won {formatDate(wonDate)}
            </span>
          )}
          {crmUrl && (
            <a
              href={crmUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 hover:text-emerald-800 transition-colors"
              title="Open in CRM"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>

      {/* Details row */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pl-5">
        {/* Amount */}
        {deal.amount != null && (
          <div className="flex items-center gap-1.5">
            <DollarSign className="w-3 h-3 text-muted-foreground shrink-0" />
            <span className="text-xs text-muted-foreground">
              {formatCurrency(deal.amount)}
            </span>
          </div>
        )}

        {/* Seller */}
        {seller && (
          <div className="flex items-center gap-1.5">
            <User className="w-3 h-3 text-muted-foreground shrink-0" />
            <span className="text-xs text-muted-foreground truncate">{seller}</span>
          </div>
        )}

        {/* Customer Team */}
        {deal.contacts && deal.contacts.length > 0 && (
          <div className="flex items-start gap-1.5 col-span-2">
            <Users className="w-3 h-3 text-muted-foreground shrink-0 mt-0.5" />
            <span className="text-xs text-muted-foreground">
              {deal.contacts
                .map((c) => [c.name, c.title].filter(Boolean).join(", "))
                .join(" · ")}
            </span>
          </div>
        )}

        {/* Winning Reason */}
        {deal.closed_won_reason && (
          <div className="flex items-start gap-1.5 col-span-2">
            <TrendingUp className="w-3 h-3 text-emerald-600 shrink-0 mt-0.5" />
            <span className="text-xs text-muted-foreground">
              {deal.closed_won_reason}
            </span>
          </div>
        )}

        {/* Competitor */}
        {deal.competitor && (
          <div className="flex items-center gap-1.5 col-span-2">
            <Swords className="w-3 h-3 text-muted-foreground shrink-0" />
            <span className="text-xs text-muted-foreground">
              Beat {deal.competitor}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function SimilarWonDealsCard({ domain }: SimilarWonDealsCardProps) {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<SimilarWonDealsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!domain) {
      setResponse(null);
      setLoading(false);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    const authToken = localStorage.getItem("authToken") || "";
    const orgId = localStorage.getItem("orgId") || "";
    const params = new URLSearchParams({ domain, limit: "10" });

    fetch(
      `${API_BASE_URL}/api/${API_ENDPOINTS.SIMILAR_WON_DEALS}/${orgId}?${params.toString()}`,
      {
        headers: {
          authToken,
          Accept: "application/json",
        },
      }
    )
      .then((res) => {
        if (!res.ok) throw new Error(`${res.status}`);
        return res.json() as Promise<SimilarWonDealsResponse>;
      })
      .then((data) => {
        if (!cancelled) {
          setResponse(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || "Failed to load similar deals");
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [domain]);

  const deals = response?.deals ?? [];
  const matchedBy = response?.matchedBy;

  // Hide card when no data to show
  if (!loading && (error || !domain || deals.length === 0)) return null;

  return (
    <div className="bg-card rounded-lg p-4 border border-input">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-600" />
          Similar Won Deals
          {!loading && deals.length > 0 && (
            <span className="text-[10px] font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">
              {deals.length}
            </span>
          )}
        </h2>
        {loading && (
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        )}
      </div>

      {/* Matched-by context */}
      {matchedBy && (deals.length > 0) && (
        <p className="text-[10px] text-muted-foreground mb-3">
          Matched by{" "}
          {[matchedBy.industry, matchedBy.employeeCount ? `~${matchedBy.employeeCount} employees` : null]
            .filter(Boolean)
            .join(" · ")}
          {matchedBy.companiesMatched != null &&
            ` across ${matchedBy.companiesMatched} companies`}
        </p>
      )}

      {/* Body */}
      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 rounded-lg bg-muted animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <p className="text-xs text-muted-foreground text-center py-4">
          Unable to load similar deals
        </p>
      ) : !domain ? (
        <p className="text-xs text-muted-foreground text-center py-4">
          No company domain available
        </p>
      ) : deals.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-4">
          No similar won deals found.
        </p>
      ) : (
        <div className="space-y-2 max-h-[480px] overflow-y-auto pr-1">
          {deals.map((deal, i) => (
            <DealRow key={i} deal={deal} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
