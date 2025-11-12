import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchDmsPerAccount, type DateRange, type DmsPerAccountResponse } from "@/lib/reportsApi";

type Props = {
  dateRange: DateRange;
};

const DmsPerAccountCard: React.FC<Props> = ({ dateRange }) => {
  const [data, setData] = useState<DmsPerAccountResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    let timer: number | undefined;
    setLoading(true);
    setError(null);
    const startedAt = Date.now();
    fetchDmsPerAccount(dateRange)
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
    const sorted = [...items].sort((a, b) => b.Count - a.Count).slice(0, 10);
    return sorted.map((x) => ({ name: x.Account || "—", value: x.Count }));
  }, [data]);

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-cyan-500 to-blue-500 rounded-full" />
          DMs per Account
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
    </div>
  );
};

export default DmsPerAccountCard;
