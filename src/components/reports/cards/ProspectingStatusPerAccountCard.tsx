import React, { useEffect, useMemo, useState } from "react";
import { fetchProspectingStatusPerAccount, type DateRange, type ProspectingStatusPerAccountResponse } from "@/lib/reportsApi";

type Props = { dateRange: DateRange };

const ProspectingStatusPerAccountCard: React.FC<Props> = ({ dateRange }) => {
  const [data, setData] = useState<ProspectingStatusPerAccountResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchProspectingStatusPerAccount(dateRange)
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

  const items = useMemo(() => {
    const arr = data?.Items || [];
    const sorted = [...arr].sort((a, b) => b.TotalContacts - a.TotalContacts).slice(0, 10);
    return sorted.map((x) => ({
      id: x.CompanyId,
      total: x.TotalContacts || 0,
      prospected: x.ProspectedCount || 0,
    }));
  }, [data]);

  return (
    <div className="rounded-lg border border-teams-border bg-teams-surface p-4" aria-live="polite">
      <div className="mb-2 text-sm font-semibold">Prospecting Status per Account</div>
      {loading ? (
        <ul className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <li key={i} className="text-xs">
              <div className="mb-1 flex items-center justify-between">
                <div className="h-4 w-40 animate-pulse rounded bg-teams-border" />
                <div className="h-3 w-16 animate-pulse rounded bg-teams-border" />
              </div>
              <div className="h-2 w-full rounded bg-teams-border" />
            </li>
          ))}
        </ul>
      ) : error ? (
        <div className="text-xs text-red-500">{error}</div>
      ) : items.length === 0 ? (
        <div className="text-xs text-teams-muted">No data</div>
      ) : (
        <ul className="space-y-2">
          {items.map((x) => {
            const pct = x.total > 0 ? Math.round((x.prospected / x.total) * 100) : 0;
            return (
              <li key={x.id} className="text-xs" aria-label={`Account ${x.id} ${pct}% prospected`}>
                <div className="mb-1 flex items-center justify-between">
                  <span className="truncate font-medium">{x.id}</span>
                  <span className="text-teams-muted">{x.prospected}/{x.total} ({pct}%)</span>
                </div>
                <div className="h-2 w-full rounded bg-teams-border" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                  <div className="h-2 rounded bg-emerald-500" style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default ProspectingStatusPerAccountCard;
