import React, { useEffect, useState } from "react";
import { Building2, ChevronDown, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  type DateRange,
  fetchAccountsWithOrgChartBuiltByUser,
  type AccountsWithOrgChartBuiltByUserResponse,
  type AccountsWithOrgChartBuiltByUserItem,
} from "@/lib/reportsApi";

type Props = { dateRange: DateRange; userId?: string };

const AccountsWithOrgChartBuiltCard: React.FC<Props> = ({ dateRange, userId }) => {
  const [data, setData] = useState<AccountsWithOrgChartBuiltByUserResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchAccountsWithOrgChartBuiltByUser(dateRange, userId)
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
  }, [dateRange, userId]);

  const users: AccountsWithOrgChartBuiltByUserItem[] = data?.Items ?? [];
  const count = users.length;

  const toggle = (userId: string) => {
    setExpanded((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-[box-shadow,border-color] duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-indigo-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full" />
          Accounts with Org Chart Built
        </div>
        {loading ? (
          <>
            <Skeleton className="h-10 w-24 rounded-lg" />
            <div className="mt-4 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-teams-hover/30">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-20" />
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
                <div className="text-xs text-teams-muted mt-0.5">users</div>
              </div>
            </div>
            <div className="mt-4 text-xs font-medium text-teams-muted">Users with built org charts</div>
            <div className="mt-2 max-h-64 overflow-auto pr-1">
            <ul className="space-y-2 text-xs">
              {users.map((u) => {
                const isOpen = !!expanded[u.UserId];
                const latest = u.Accounts[0]?.LastUpdated ? new Date(u.Accounts[0].LastUpdated) : null;
                return (
                  <li key={u.UserId} className="rounded-lg border border-teams-border/30 overflow-hidden">
                    <button
                      onClick={() => toggle(u.UserId)}
                      className="w-full flex items-center justify-between p-2.5 bg-teams-hover/30 hover:bg-teams-hover/50 transition-colors"
                    >
                      <div className="flex items-center gap-2 text-teams-foreground">
                        {isOpen ? (
                          <ChevronDown className="h-4 w-4 text-teams-muted" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-teams-muted" />
                        )}
                        <span className="font-medium truncate">{u.Name}</span>
                        <span className="ml-2 text-[10px] text-teams-muted">{u.Accounts.length} accounts</span>
                      </div>
                      <div className="text-teams-muted text-[10px]">
                        {latest ? latest.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                      </div>
                    </button>
                    {isOpen && (
                      <div className="bg-teams-surface p-2 border-t border-teams-border/30">
                        <ul className="space-y-1">
                          {u.Accounts.map((a) => (
                            <li key={`${a.AccountId ?? a.AccountName}`}
                                className="flex items-center justify-between p-2 rounded-md hover:bg-teams-hover/30">
                              <span className="truncate text-teams-foreground">{a.AccountName ?? a.AccountId}</span>
                              <span className="text-teams-muted text-[10px]">
                                {a.LastUpdated ? new Date(a.LastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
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
          </>
        )}
      </div>
    </div>
  );
};

export default AccountsWithOrgChartBuiltCard;
