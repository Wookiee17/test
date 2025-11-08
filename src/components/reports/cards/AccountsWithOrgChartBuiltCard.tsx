import React, { useEffect, useMemo, useState } from "react";
import { Building2 } from "lucide-react";
import { type DateRange, fetchAccountsWithOrgChartBuilt, type AccountsWithOrgChartBuiltResponse } from "@/lib/reportsApi";

type Props = { dateRange: DateRange };

const AccountsWithOrgChartBuiltCard: React.FC<Props> = ({ dateRange }) => {
  const [data, setData] = useState<AccountsWithOrgChartBuiltResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchAccountsWithOrgChartBuilt(dateRange)
      .then((res) => {
        if (!mounted) return;
        setData(res);
      })
      .catch((e: unknown) => {
        if (!mounted) return;
        setError(e instanceof Error ? e.message : "Failed to load");
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [dateRange]);

  const recent = useMemo(() => {
    const items = data?.Items || [];
    return [...items]
      .sort((a, b) => (b.LastUpdated ? Date.parse(b.LastUpdated) : 0) - (a.LastUpdated ? Date.parse(a.LastUpdated) : 0))
      .slice(0, 5);
  }, [data]);

  const count = data?.Items?.length ?? 0;

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full" />
          Accounts with Org Chart Built
        </div>
        {loading ? (
          <>
            <div className="h-10 w-24 animate-pulse rounded-lg bg-teams-hover/50" />
            <div className="mt-4 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-teams-hover/30">
                  <div className="h-4 w-40 animate-pulse rounded bg-teams-hover/50" />
                  <div className="h-4 w-20 animate-pulse rounded bg-teams-hover/50" />
                </div>
              ))}
            </div>
          </>
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30">
                <Building2 className="h-6 w-6 text-indigo-400" />
              </div>
              <div>
                <div className="text-3xl font-bold bg-gradient-to-br from-teams-foreground to-teams-muted bg-clip-text text-transparent">
                  {count}
                </div>
                <div className="text-xs text-teams-muted mt-0.5">accounts</div>
              </div>
            </div>
            <div className="mt-4 text-xs font-medium text-teams-muted">Most recently updated</div>
            <ul className="mt-2 space-y-2 text-xs">
              {recent.map((x, idx) => (
                <li 
                  key={x.CompanyId} 
                  className="flex items-center justify-between p-2.5 rounded-lg bg-teams-hover/30 hover:bg-teams-hover/50 transition-colors border border-teams-border/30"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <span className="truncate font-medium text-teams-foreground">{x.CompanyId}</span>
                  <span className="text-teams-muted text-[10px] ml-2">
                    {x.LastUpdated ? new Date(x.LastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ""}
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
};

export default AccountsWithOrgChartBuiltCard;
