import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, CalendarClock, Mail, MessageSquare, Users } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fetchDmsPerAccountV2, fetchDmsPerAccountDetails, type DateRange, type DmsPerAccountDetailsResponse, type DmsPerAccountResponse } from "@/lib/reportsApi";

type Props = {
  dateRange: DateRange;
};

const formatRangeLabel = (from?: string, to?: string): string => {
  if (!from || !to) return "";
  const format = (value: string) => {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };
  return `${format(from)} – ${format(to)}`;
};

const DmsPerAccountCard: React.FC<Props> = ({ dateRange }) => {
  const [data, setData] = useState<DmsPerAccountResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [details, setDetails] = useState<DmsPerAccountDetailsResponse | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let timer: number | undefined;
    setLoading(true);
    setError(null);
    const startedAt = Date.now();
    fetchDmsPerAccountV2(dateRange)
      .then((res) => {
        if (!mounted) return;
        setData(res);
        const elapsed = Date.now() - startedAt;
        const remain = Math.max(0, 400 - elapsed);
        timer = window.setTimeout(() => { if (mounted) setLoading(false); }, remain);
      })
      .catch((e: unknown) => {
        if (!mounted) return;
        setError(e instanceof Error ? e.message : "Failed to load");
        const elapsed = Date.now() - startedAt;
        const remain = Math.max(0, 400 - elapsed);
        timer = window.setTimeout(() => { if (mounted) setLoading(false); }, remain);
      });
    return () => {
      mounted = false;
      if (timer) window.clearTimeout(timer);
    };
  }, [dateRange]);

  const chartData = useMemo(() => {
    const items = data?.Items || [];
    const sorted = [...items].sort((a, b) => b.Count - a.Count);
    const top = sorted.slice(0, 10);
    return top.map((x) => ({ name: x.Account || "—", value: x.Count }));
  }, [data]);

  const detailRows = useMemo(() => {
    const items = data?.Items || [];
    return [...items].sort((a, b) => b.Count - a.Count);
  }, [data]);

  const totalDms = useMemo(() => {
    return (data?.Items ?? []).reduce((sum, item) => sum + item.Count, 0);
  }, [data]);

  const selectedDetailsAccount = useMemo(() => {
    if (!selectedAccount || !details) return null;
    return (details.Items || []).find((it) => it.Account === selectedAccount) ?? null;
  }, [selectedAccount, details]);

  useEffect(() => {
    if (!isDetailOpen || details) return;
    let cancelled = false;
    setDetailsLoading(true);
    fetchDmsPerAccountDetails(dateRange)
      .then((res) => {
        if (cancelled) return;
        setDetails(res);
      })
      .catch((e) => {
        if (cancelled) return;
        console.warn("[Reports] fetchDmsPerAccountDetails failed", e);
      })
      .finally(() => {
        if (cancelled) return;
        setDetailsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isDetailOpen, details, dateRange]);

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-gradient-to-b from-cyan-500 to-blue-500 rounded-full" />
            DMs per Account
          </div>
          <button
            type="button"
            onClick={() => setIsDetailOpen(true)}
            className="text-[11px] font-medium text-teams-accent hover:text-teams-accent/80 hover:underline"
          >
            View details
          </button>
        </div>
        {error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : (
          <div className="relative h-64">
            {!loading && (
              chartData.length === 0 ? (
                <div className="text-xs text-teams-muted bg-teams-hover/30 px-3 py-2 rounded-lg">No data available</div>
              ) : (
                <div className="h-full overflow-auto" role="img" aria-label="DMs per Account bar chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 8 }} barSize={25} barCategoryGap={14}>
                      <defs>
                        <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.8}/>
                          <stop offset="100%" stopColor="#0ea5e9" stopOpacity={1}/>
                        </linearGradient>
                      </defs>
                      <XAxis type="number" hide />
                      <YAxis 
                        type="category" 
                        dataKey="name" 
                        width={140} 
                        tick={{ fontSize: 11, fill: '#9ca3af' }} 
                      />
                      <Tooltip 
                        wrapperClassName="text-xs" 
                        contentStyle={{ 
                          borderRadius: 8, 
                          border: '1px solid rgba(14, 165, 233, 0.3)',
                          backgroundColor: 'transparent',
                          backdropFilter: 'none',
                          boxShadow: 'none',
                          padding: '6px 10px'
                        }}
                        labelStyle={{ color: '#9ca3af', fontSize: 10, fontWeight: 600 }}
                        itemStyle={{ color: '#0ea5e9', fontSize: 11, fontWeight: 700 }}
                        cursor={{ fill: 'rgba(14, 165, 233, 0.1)' }}
                      />
                      <Bar 
                        dataKey="value" 
                        fill="url(#barGradient)" 
                        radius={[0, 6, 6, 0]} 
                        animationDuration={1000}
                        onClick={(entry) => {
                          const name = (entry as any)?.payload?.name as string | undefined;
                          if (name) {
                            setSelectedAccount(name);
                            setIsDetailOpen(true);
                          }
                        }}
                      >
                        <LabelList dataKey="value" position="insideRight" fill="#ffffff" fontSize={11} formatter={(v: number) => `${v}`} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )
            )}
            {loading && (
              <div className="absolute inset-0 z-10 rounded-lg overflow-hidden">
                <div className="absolute inset-0 bg-teams-hover/50" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-[shimmer_1.2s_linear_infinite]" />
                <div className="relative h-full p-4 space-y-3">
                  <div className="h-4 w-40 rounded bg-teams-hover/80" />
                  <div className="h-6 w-28 rounded bg-teams-hover/70" />
                  <div className="mt-2 h-36 w-full rounded bg-teams-hover/60" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-xl">
          <div className="rounded-xl border border-input bg-card p-5 shadow-xl space-y-4 text-xs">
            <div className="h-1 w-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-500 to-cyan-400 mb-3" />
            <DialogHeader className="mb-1">
              <DialogTitle className="text-sm font-semibold text-teams-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <BarChart3 className="h-3.5 w-3.5 text-teams-muted" />
                  <span>DMs per Account &ndash; details</span>
                </span>
              </DialogTitle>
              {data?.From && data?.To && (
                <DialogDescription className="flex items-center gap-1 text-[11px] text-teams-muted">
                  <CalendarClock className="h-3 w-3" />
                  <span>Range: {formatRangeLabel(data.From, data.To)}</span>
                </DialogDescription>
              )}
            </DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teams-hover/40 px-2 py-0.5">
                <Users className="h-3 w-3 text-teams-muted" />
                <span className="uppercase tracking-wide text-[10px]">Accounts</span>
                <span className="font-semibold text-teams-foreground">{detailRows.length}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teams-hover/40 px-2 py-0.5">
                <MessageSquare className="h-3 w-3 text-teams-muted" />
                <span className="uppercase tracking-wide text-[10px]">Total DMs</span>
                <span className="font-semibold text-teams-foreground">{totalDms}</span>
              </span>
            </div>
            <div className="max-h-72 overflow-y-auto rounded-lg border border-input bg-card">
              {detailRows.length === 0 ? (
                <div className="px-3 py-4 text-[11px] text-teams-muted">No data available</div>
              ) : (
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead>
                    <tr className="sticky top-0 z-10 bg-teams-hover/40 text-teams-muted border-b border-teams-border/60">
                      <th className="py-1.5 pl-3 pr-2 font-medium">Account</th>
                      <th className="py-1.5 pr-3 text-right font-medium">DMs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {detailRows.map((row, idx) => {
                      const accountName = row.Account || "—";
                      const isSelected = selectedAccount === accountName;
                      return (
                        <React.Fragment key={row.Account || idx}>
                          <tr
                            className="border-b border-teams-border/40 last:border-0 hover:bg-teams-hover/30 cursor-pointer"
                            onClick={() => setSelectedAccount(isSelected ? null : accountName)}
                          >
                            <td className="py-1.5 pl-3 pr-2 align-middle text-[11px]">
                              {accountName}
                            </td>
                            <td className="py-1.5 pr-3 text-right align-middle text-[11px] font-semibold">
                              {row.Count}
                            </td>
                          </tr>
                          {isSelected && (
                            <tr className="bg-teams-hover/20">
                              <td colSpan={2} className="px-3 pb-2 pt-1 align-top">
                                <div className="mt-1 space-y-2">
                                  <div className="flex items-center justify-between text-[11px] font-semibold text-teams-foreground">
                                    <span>
                                      Details for <span className="underline decoration-dotted">{accountName}</span>
                                    </span>
                                    {detailsLoading && (
                                      <span className="text-[10px] text-teams-muted">Loading details…</span>
                                    )}
                                  </div>
                                  {!details && !detailsLoading && (
                                    <div className="text-[11px] text-teams-muted">No additional details available.</div>
                                  )}
                                  {selectedDetailsAccount && selectedDetailsAccount.Account === accountName && selectedDetailsAccount.Users.length > 0 && (
                                    <div className="max-h-60 overflow-y-auto rounded-lg border border-input bg-card/80">
                                      <table className="w-full text-left border-collapse text-[11px]">
                                        <thead>
                                          <tr className="sticky top-0 z-10 bg-teams-hover/40 text-teams-muted border-b border-teams-border/60">
                                            <th className="py-1.5 pl-3 pr-2 font-medium">User</th>
                                            <th className="py-1.5 pr-2 font-medium">Contact</th>
                                            <th className="py-1.5 pr-2 font-medium">Title</th>
                                            <th className="py-1.5 pr-2 font-medium">Email</th>
                                            <th className="py-1.5 pr-3 text-right font-medium">DMs</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {selectedDetailsAccount.Users.flatMap((u) =>
                                            u.Contacts.length === 0
                                              ? [
                                                  <tr key={`${u.UserId}-empty`} className="border-b border-teams-border/40 last:border-0">
                                                    <td className="py-1.5 pl-3 pr-2 align-middle font-medium">{u.UserName ?? u.UserId}</td>
                                                    <td className="py-1.5 pr-2 align-middle text-teams-muted">—</td>
                                                    <td className="py-1.5 pr-2 align-middle text-teams-muted">—</td>
                                                    <td className="py-1.5 pr-2 align-middle text-teams-muted">—</td>
                                                    <td className="py-1.5 pr-3 text-right align-middle font-semibold">{u.DmCount}</td>
                                                  </tr>,
                                                ]
                                              : u.Contacts.map((c) => (
                                                  <tr key={`${u.UserId}-${c.ContactId}`} className="border-b border-teams-border/40 last:border-0">
                                                    <td className="py-1.5 pl-3 pr-2 align-middle font-medium">{u.UserName ?? u.UserId}</td>
                                                    <td className="py-1.5 pr-2 align-middle">{c.Name || "—"}</td>
                                                    <td className="py-1.5 pr-2 align-middle text-teams-muted">{c.Title || "—"}</td>
                                                    <td className="py-1.5 pr-2 align-middle flex items-center gap-1 text-teams-muted">
                                                      {c.Email || "—"}
                                                      {c.Email && <Mail className="h-3 w-3" />}
                                                    </td>
                                                    <td className="py-1.5 pr-3 text-right align-middle font-semibold">{c.DmCount}</td>
                                                  </tr>
                                                ))
                                          )}
                                        </tbody>
                                      </table>
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DmsPerAccountCard;
