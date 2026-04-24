import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from "recharts";
import type { ValueType, NameType } from "recharts/types/component/DefaultTooltipContent";
import { fetchOrgChartContactsPerAccount, type DateRange, type OrgChartContactsPerAccountResponse } from "@/lib/reportsApi";
import { Skeleton } from "@/components/ui/skeleton";

type Props = { dateRange: DateRange; userId?: string };

const OrgChartContactsPerAccountCard: React.FC<Props> = ({ dateRange, userId }) => {
  const [data, setData] = useState<OrgChartContactsPerAccountResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchOrgChartContactsPerAccount(dateRange, userId)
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

  type ChartDatum = { name: string; value: number; users: Array<{ Name: string; ContactCount: number }> };

  const chartData = useMemo<ChartDatum[]>(() => {
    const items = data?.Items || [];
    const sorted = [...items].sort((a, b) => b.ContactCount - a.ContactCount).slice(0, 10);
    return sorted.map((x) => ({ name: x.CompanyId, value: x.ContactCount, users: x.Users || [] }));
  }, [data]);

  const CustomTooltip = ({ active, payload }: TooltipProps<ValueType, NameType>) => {
    if (!active || !payload || payload.length === 0) return null;
    const d = payload[0]?.payload as ChartDatum;
    return (
      <div className="rounded-lg border border-violet-500/30 bg-teams-surface/90 px-3 py-2 text-xs shadow-lg">
        <div className="font-semibold text-teams-muted mb-1">{d?.name}</div>
        <div className="text-[11px] text-violet-300">Total: {d?.value}</div>
        {d?.users && d.users.length > 0 && (
          <div className="mt-1 max-h-40 overflow-auto pr-1">
            {d.users.map((u, idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 text-[11px]">
                <span className="text-teams-muted truncate max-w-[160px]">{u.Name}</span>
                <span className="text-violet-300 font-semibold">{u.ContactCount}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-[box-shadow,border-color] duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-violet-500 to-purple-500 rounded-full" />
          Org Chart Contacts per Account
        </div>
        {loading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : chartData.length === 0 ? (
          <div className="text-xs text-teams-muted bg-teams-hover/30 px-3 py-2 rounded-lg">No data available</div>
        ) : (
          <div className="h-64 overflow-hidden" role="img" aria-label="Org Chart Contacts per Account bar chart">
            <ResponsiveContainer width="100%" height="100%" debounce={200}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 8 }} barSize={25} barCategoryGap={14}>
                <defs>
                  <linearGradient id="orgChartGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={1}/>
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
                  cursor={{ fill: 'rgba(99, 102, 241, 0.1)' }}
                  content={<CustomTooltip />}
                />
                <Bar 
                  dataKey="value" 
                  fill="url(#orgChartGradient)" 
                  radius={[0, 6, 6, 0]} 
                  animationDuration={400}
                >
                  <LabelList dataKey="value" position="insideRight" fill="#ffffff" fontSize={11} formatter={(v: number) => `${v}`} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrgChartContactsPerAccountCard;
