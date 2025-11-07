import React, { useEffect, useMemo, useState } from "react";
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
    <div className="rounded-lg border border-teams-border bg-teams-surface p-4" aria-live="polite">
      <div className="mb-2 text-sm font-semibold">Accounts with Org Chart Built</div>
      {loading ? (
        <>
          <div className="h-8 w-20 animate-pulse rounded bg-teams-border" />
          <div className="mt-3 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-3 w-40 animate-pulse rounded bg-teams-border" />
                <div className="h-3 w-16 animate-pulse rounded bg-teams-border" />
              </div>
            ))}
          </div>
        </>
      ) : error ? (
        <div className="text-xs text-red-500">{error}</div>
      ) : (
        <>
          <div className="text-2xl font-bold">{count}</div>
          <div className="mt-2 text-xs text-teams-muted">Most recently updated</div>
          <ul className="mt-1 space-y-1 text-xs">
            {recent.map((x) => (
              <li key={x.CompanyId} className="flex items-center justify-between">
                <span className="truncate">{x.CompanyId}</span>
                <span className="text-teams-muted">{x.LastUpdated ? new Date(x.LastUpdated).toLocaleDateString() : ""}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default AccountsWithOrgChartBuiltCard;
