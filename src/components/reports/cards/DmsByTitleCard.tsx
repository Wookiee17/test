import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, CalendarClock, Layers, Mail, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fetchDmsByTitleV2, fetchDmsByTitleDetails, type DateRange, type DmsByTitleDetailsResponse, type DmsByTitleResponse } from "@/lib/reportsApi";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  dateRange: DateRange;
  userId?: string;
};

const LABELS: Array<keyof Required<Omit<DmsByTitleResponse, "From" | "To">>> = [
  "CLevel",
  "Director",
  "Manager",
  "Other",
];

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
  return `${format(from)} â€“ ${format(to)}`;
};

const DmsByTitleCard: React.FC<Props> = ({ dateRange, userId }) => {
  const [data, setData] = useState<DmsByTitleResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [details, setDetails] = useState<DmsByTitleDetailsResponse | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchDmsByTitleV2(dateRange, userId)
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

  const chartData = useMemo(() => {
    const d = data || {};
    return LABELS.map((label) => ({ name: label, value: (d[label] as number) ?? 0 }));
  }, [data]);

  const totalDms = useMemo(() => {
    return chartData.reduce((sum, row) => sum + (row.value as number), 0);
  }, [chartData]);

  const selectedDetailsRole = useMemo(() => {
    if (!selectedRole || !details) return null;
    return (details.Items || []).find((it) => it.TitleBucket === selectedRole) ?? null;
  }, [selectedRole, details]);

  useEffect(() => {
    if (!isDetailOpen || details) return;
    let cancelled = false;
    setDetailsLoading(true);
    fetchDmsByTitleDetails(dateRange, userId)
      .then((res) => {
        if (cancelled) return;
        setDetails(res);
      })
      .catch((e) => {
        if (cancelled) return;
        console.warn("[Reports] fetchDmsByTitleDetails failed", e);
      })
      .finally(() => {
        if (cancelled) return;
        setDetailsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isDetailOpen, details, dateRange, userId]);

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-[box-shadow,border-color] duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full" />
            DMs by Title
          </div>
          <button
            type="button"
            onClick={() => setIsDetailOpen(true)}
            className="text-[11px] font-medium text-teams-accent hover:text-teams-accent/80 hover:underline"
          >
            View details
          </button>
        </div>
        {loading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : (
          <div className="h-64 overflow-hidden" role="img" aria-label="DMs by Title bar chart">
            <ResponsiveContainer width="100%" height="100%" debounce={200}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 8 }} barSize={25} barCategoryGap={14}>
                <defs>
                  <linearGradient id="titleGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tick={{ fontSize: 11, fill: '#9ca3af' }}
                />
                <Tooltip
                  wrapperClassName="text-xs"
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                    backgroundColor: 'transparent',
                    backdropFilter: 'none',
                    boxShadow: 'none',
                    padding: '6px 10px'
                  }}
                  labelStyle={{ color: '#9ca3af', fontSize: 10, fontWeight: 600 }}
                  itemStyle={{ color: '#22c55e', fontSize: 11, fontWeight: 700 }}
                  cursor={{ fill: 'rgba(34, 197, 94, 0.1)' }}
                />
                <Bar
                  dataKey="value"
                  fill="url(#titleGradient)"
                  radius={[0, 6, 6, 0]}
                  animationDuration={400}
                  onClick={(entry) => {
                    const name = (entry as any)?.payload?.name as string | undefined;
                    if (name) {
                      setSelectedRole(String(name));
                      setIsDetailOpen(true);
                    }
                  }}
                >
                  <LabelList dataKey="value" position="insideRight" fill="#ffffff" fontSize={11} formatter={(v: number) => `${v}`} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-xl">
          <div className="rounded-xl border border-input bg-card p-5 shadow-xl space-y-4 text-xs">
            <div className="h-1 w-full rounded-full bg-gradient-to-r from-emerald-400 via-lime-400 to-emerald-400 mb-3" />
            <DialogHeader className="mb-1">
              <DialogTitle className="text-xs font-semibold text-teams-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <BarChart3 className="h-3.5 w-3.5 text-teams-muted" />
                  <span>DMs by Title &ndash; details</span>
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
                <Layers className="h-3 w-3 text-teams-muted" />
                <span className="uppercase tracking-wide text-[10px]">Roles</span>
                <span className="font-semibold text-teams-foreground">{chartData.length}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teams-hover/40 px-2 py-0.5">
                <MessageSquare className="h-3 w-3 text-teams-muted" />
                <span className="uppercase tracking-wide text-[10px]">Total DMs</span>
                <span className="font-semibold text-teams-foreground">{totalDms}</span>
              </span>
            </div>
            <div className="max-h-72 overflow-y-auto rounded-lg border border-input bg-card">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="sticky top-0 z-10 bg-teams-hover/40 text-teams-muted border-b border-teams-border/60">
                    <th className="py-1.5 pl-3 pr-2 font-medium">Roles</th>
                    <th className="py-1.5 pr-3 text-right font-medium">DMs</th>
                  </tr>
                </thead>
                <tbody>
                  {chartData.map((row) => {
                    const roleName = String(row.name);
                    const isSelected = selectedRole === roleName;
                    return (
                      <React.Fragment key={roleName}>
                        <tr
                          className="border-b border-teams-border/40 last:border-0 hover:bg-teams-hover/30 cursor-pointer"
                          onClick={() => setSelectedRole(isSelected ? null : roleName)}
                        >
                          <td className="py-1.5 pl-3 pr-2 align-middle">{row.name}</td>
                          <td className="py-1.5 pr-3 text-right align-middle font-semibold">{row.value}</td>
                        </tr>
                        {isSelected && (
                          <tr className="bg-teams-hover/20">
                            <td colSpan={2} className="px-3 pb-2 pt-1 align-top">
                              <div className="mt-1 space-y-2">
                                <div className="flex items-center justify-between text-[11px] font-semibold text-teams-foreground">
                                  <span>
                                    Details for <span className="underline decoration-dotted">{roleName}</span>
                                  </span>
                                  {detailsLoading && (
                                    <span className="text-[10px] text-teams-muted">Loading detailsâ€¦</span>
                                  )}
                                </div>
                                {!details && !detailsLoading && (
                                  <div className="text-[11px] text-teams-muted">No additional details available.</div>
                                )}
                                {selectedDetailsRole && selectedDetailsRole.TitleBucket === roleName && selectedDetailsRole.Users.length > 0 && (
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
                                        {selectedDetailsRole.Users.flatMap((u) =>
                                          u.Contacts.length === 0
                                            ? [
                                              <tr key={`${u.UserId}-empty`} className="border-b border-teams-border/40 last:border-0">
                                                <td className="py-1.5 pl-3 pr-2 align-middle font-medium">{u.UserName ?? u.UserId}</td>
                                                <td className="py-1.5 pr-2 align-middle text-teams-muted">â€”</td>
                                                <td className="py-1.5 pr-2 align-middle text-teams-muted">â€”</td>
                                                <td className="py-1.5 pr-2 align-middle text-teams-muted">â€”</td>
                                                <td className="py-1.5 pr-3 text-right align-middle font-semibold">{u.DmCount}</td>
                                              </tr>,
                                            ]
                                            : u.Contacts.map((c) => (
                                              <tr key={`${u.UserId}-${c.ContactId}`} className="border-b border-teams-border/40 last:border-0">
                                                <td className="py-1.5 pl-3 pr-2 align-middle font-medium">{u.UserName ?? u.UserId}</td>
                                                <td className="py-1.5 pr-2 align-middle">{c.Name || "â€”"}</td>
                                                <td className="py-1.5 pr-2 align-middle text-teams-muted">{c.Title || "â€”"}</td>
                                                <td className="py-1.5 pr-2 align-middle flex items-center gap-1 text-teams-muted">
                                                  {c.Email || "â€”"}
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
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DmsByTitleCard;

