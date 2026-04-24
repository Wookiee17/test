import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import type { ValueType, NameType } from "recharts/types/component/DefaultTooltipContent";
import { fetchMeetingsBetweenOrgAndContacts, type DateRange, type ProspectingStatusPerAccountResponse } from "@/lib/reportsApi";
import { Skeleton } from "@/components/ui/skeleton";

type Props = { dateRange: DateRange; userId?: string };

// Shape used by the chart
type ChartDatum = {
  name: string;
  meetings: number; // mapping ProspectedCount => meetings
  totalContacts: number;
  contacts: Array<{
    ContactId: string;
    ContactName?: string;
    Email?: string;
    Designation?: string;
    LinkedIn?: string;
    Industry?: string;
    Domain?: string;
  }>;
};

const MeetingsBetweenOrgAndContactsCard: React.FC<Props> = ({ dateRange, userId }) => {
  const [data, setData] = useState<ProspectingStatusPerAccountResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchMeetingsBetweenOrgAndContacts(dateRange, userId)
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

  const chartData = useMemo<ChartDatum[]>(() => {
    const items = data?.Items || [];
    // Sort desc by meetings (ProspectedCount) and take top 10
    const top = [...items]
      .sort((a, b) => (b.ProspectedCount ?? 0) - (a.ProspectedCount ?? 0))
      .slice(0, 10);
    return top.map((x) => ({
      name: x.CompanyId,
      meetings: x.ProspectedCount ?? 0,
      totalContacts: x.TotalContacts ?? 0,
      contacts: x.Contacts || [],
    }));
  }, [data]);

  useEffect(() => {
    if (chartData.length === 0) {
      setSelectedKey(null);
      return;
    }
    setSelectedKey((prev) => (prev && chartData.some((d) => d.name === prev) ? prev : chartData[0].name));
  }, [chartData]);

  const selectedDatum = useMemo(() => {
    if (!selectedKey) return null;
    return chartData.find((d) => d.name === selectedKey) ?? null;
  }, [chartData, selectedKey]);

  const CustomTooltip = ({ active, payload }: TooltipProps<ValueType, NameType>) => {
    if (!active || !payload || payload.length === 0) return null;
    const d = payload[0]?.payload as ChartDatum;
    return (
      <div className="rounded-lg border border-emerald-500/30 bg-teams-surface/90 px-3 py-2 text-xs shadow-lg">
        <div className="font-semibold text-teams-muted mb-1">{d?.name}</div>
        <div className="text-[11px] text-emerald-300">Meetings: {d?.meetings}</div>
        <div className="text-[11px] text-teams-muted">Contacts: {d?.totalContacts}</div>
        {d?.contacts && d.contacts.length > 0 && (
          <div className="mt-1 max-h-40 overflow-auto pr-1">
            {d.contacts.slice(0, 6).map((c, idx) => {
              const name = c.ContactName || c.ContactId || "—";
              const sub = c.Designation || c.Email || "—";
              return (
                <div key={idx} className="text-[11px]">
                  <div className="text-teams-muted truncate max-w-[220px]">{name}</div>
                  <div className="text-emerald-300 font-semibold truncate max-w-[240px]">{sub}</div>
                </div>
              );
            })}
            {d.contacts.length > 6 && (
              <div className="text-[10px] text-teams-muted mt-1">+{d.contacts.length - 6} more…</div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-[box-shadow,border-color] duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-emerald-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-emerald-500 to-green-500 rounded-full" />
          Meetings between Org chart Contacts
        </div>
        {loading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : chartData.length === 0 ? (
          <div className="text-xs text-teams-muted bg-teams-hover/30 px-3 py-2 rounded-lg">No data available</div>
        ) : (
          <div className="space-y-4">
            <div className="h-56 overflow-hidden" role="img" aria-label="Meetings between Org and Contacts chart">
              <ResponsiveContainer width="100%" height="100%" debounce={200}>
                <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 8 }} barSize={25} barCategoryGap={14}>
                <defs>
                  <linearGradient id="meetingsGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.85}/>
                    <stop offset="100%" stopColor="#10b981" stopOpacity={1}/>
                  </linearGradient>
                  <linearGradient id="meetingsGradientSelected" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#a7f3d0" stopOpacity={0.95}/>
                    <stop offset="100%" stopColor="#34d399" stopOpacity={1}/>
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
                  cursor={{ fill: 'rgba(16, 185, 129, 0.1)' }}
                  content={<CustomTooltip />}
                />
                <Bar 
                  dataKey="meetings" 
                  fill="url(#meetingsGradient)" 
                  radius={[0, 6, 6, 0]} 
                  animationDuration={400}
                  onClick={(payload) => {
                    const next = (payload as unknown as { name?: string })?.name;
                    if (next) setSelectedKey(next);
                  }}
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={entry.name === selectedKey ? "url(#meetingsGradientSelected)" : "url(#meetingsGradient)"}
                      cursor="pointer"
                    />
                  ))}
                  <LabelList dataKey="meetings" position="insideRight" fill="#ffffff" fontSize={11} formatter={(v: number) => `${v}`} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
            <div className="rounded-lg border border-teams-border/50 bg-teams-surface/60 p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="text-xs font-semibold text-teams-foreground truncate">
                  {selectedDatum?.name ?? "Contacts"}
                </div>
                <div className="text-[11px] text-teams-muted flex-shrink-0">
                  {selectedDatum?.contacts?.length ?? 0} contacts
                </div>
              </div>
              {(selectedDatum?.contacts?.length ?? 0) === 0 ? (
                <div className="mt-2 text-xs text-teams-muted">No contacts available</div>
              ) : (
                <div className="mt-2 max-h-44 overflow-auto pr-1">
                  {selectedDatum!.contacts.map((c, idx) => {
                    const name = c.ContactName || c.ContactId || "—";
                    const subLeft = c.Designation || "—";
                    const subRight = c.Email || c.Industry || "";
                    return (
                      <div key={idx} className="py-1 text-[11px]">
                        <div className="text-teams-foreground truncate max-w-[320px]">{name}</div>
                        <div className="mt-0.5 flex items-center justify-between gap-4">
                          <span className="text-teams-muted truncate max-w-[220px]">{subLeft}</span>
                          {subRight ? (
                            <span className="text-emerald-300 font-semibold truncate max-w-[220px]">{subRight}</span>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MeetingsBetweenOrgAndContactsCard;
