import React, { useEffect, useMemo, useState } from "react";
import { TrendingUp, ChevronDown, ChevronRight } from "lucide-react";
import { fetchProspectingStatusPerAccount, type DateRange, type ProspectingStatusPerAccountResponse } from "@/lib/reportsApi";
import { Skeleton } from "@/components/ui/skeleton";

type Props = { dateRange: DateRange; userId?: string };

const ProspectingStatusPerAccountCard: React.FC<Props> = ({ dateRange, userId }) => {
  const [data, setData] = useState<ProspectingStatusPerAccountResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    console.log('[Reports] ProspectingStatusPerAccountCard effect start', dateRange);
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchProspectingStatusPerAccount(dateRange, userId)
      .then((res) => {
        if (!mounted) return;
        console.log('[Reports] ProspectingStatusPerAccountCard data received', res?.Items?.length ?? 0);
        setData(res);
      })
      .catch((e: unknown) => {
        if (!mounted) return;
        console.warn('[Reports] ProspectingStatusPerAccountCard error', e);
        setError(e instanceof Error ? e.message : "Failed to load");
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [dateRange, userId]);

  const items = useMemo(() => {
    const arr = data?.Items || [];
    const sorted = [...arr]
      .sort((a, b) => b.TotalContacts - a.TotalContacts)
      .slice(0, 10);
    return sorted.map((x) => ({
      id: x.CompanyId,
      name: x.CompanyName || x.CompanyId,
      total: x.TotalContacts || 0,
      prospected: x.ProspectedCount || 0,
      contacts: x.Contacts || [],
    }));
  }, [data]);

  const toggle = (companyId: string) => {
    setExpanded((prev) => ({ ...prev, [companyId]: !prev[companyId] }));
  };

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-emerald-500 to-green-500 rounded-full" />
          Prospecting Status per Account
        </div>
        {loading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : (items.length === 0 && typeof data?.Count === 'number') ? (
          <div className="flex items-center justify-between rounded-lg bg-teams-hover/30 px-3 py-2 text-xs">
            <span className="text-teams-muted">Total accounts prospected</span>
            <span className="font-semibold text-teams-foreground bg-teams-hover/60 px-2 py-0.5 rounded-md">{data?.Count}</span>
          </div>
        ) : items.length === 0 ? (
          <div className="text-xs text-teams-muted bg-teams-hover/30 px-3 py-2 rounded-lg">No data available</div>
        ) : (
          <div className="max-h-64 overflow-auto pr-1">
          <ul className="space-y-3">
            {items.map((x, idx) => {
              const pct = x.total > 0 ? Math.round((x.prospected / x.total) * 100) : 0;
              const getProgressColor = () => {
                if (pct >= 80) return 'from-emerald-500 to-green-500';
                if (pct >= 50) return 'from-blue-500 to-cyan-500';
                if (pct >= 25) return 'from-orange-500 to-yellow-500';
                return 'from-red-500 to-orange-500';
              };
              const isOpen = !!expanded[x.id];
              return (
                <li
                  key={x.id}
                  className="text-xs rounded-lg bg-teams-hover/30 hover:bg-teams-hover/50 transition-all border border-teams-border/30"
                  aria-label={`Account ${x.name} ${pct}% prospected`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <button
                    onClick={() => toggle(x.id)}
                    className="w-full text-left p-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      {isOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 text-teams-muted" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-teams-muted" />
                      )}
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="truncate font-semibold text-teams-foreground">{x.name}</span>
                    </div>
                    <span className="text-teams-muted font-medium text-[10px] bg-teams-hover/50 px-2 py-0.5 rounded-full">
                      {x.prospected}/{x.total} ({pct}%)
                    </span>
                  </button>
                  <div className="px-3 pb-3">
                    <div className="relative h-2.5 w-full rounded-full bg-teams-border/50 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${getProgressColor()} transition-all duration-1000 ease-out`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  {isOpen && x.contacts?.length > 0 && (
                    <div className="px-3 pb-3">
                      <ul className="space-y-1">
                        {x.contacts.map((c, i) => (
                          <li key={`${c.ContactId}-${i}`} className="flex items-center justify-between p-2 rounded-md bg-teams-hover/20">
                            <span className="truncate text-teams-foreground">
                              {c.ContactName || c.ContactId}
                            </span>
                            <span className="text-teams-muted text-[10px]">
                              {c.DmSent ? 'DM sent' : 'Not sent'}
                              {c.SentOn || c.LastDmSentOn ? ` • ${new Date((c.SentOn || c.LastDmSentOn) as string).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProspectingStatusPerAccountCard;
