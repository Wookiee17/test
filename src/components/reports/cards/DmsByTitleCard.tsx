import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchDmsByTitle, type DateRange, type DmsByTitleResponse } from "@/lib/reportsApi";

type Props = {
  dateRange: DateRange;
};

const LABELS: Array<keyof Required<Omit<DmsByTitleResponse, "From" | "To">>> = [
  "CLevel",
  "Director",
  "Manager",
  "Other",
];

const DmsByTitleCard: React.FC<Props> = ({ dateRange }) => {
  const [data, setData] = useState<DmsByTitleResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchDmsByTitle(dateRange)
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

  const chartData = useMemo(() => {
    const d = data || {};
    return LABELS.map((label) => ({ name: label, value: (d[label] as number) ?? 0 }));
  }, [data]);

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-green-500 to-emerald-500 rounded-full" />
          DMs by Title
        </div>
        {loading ? (
          <div className="h-64 w-full animate-pulse rounded-lg bg-teams-hover/50" />
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : (
          <div className="h-64 overflow-auto" role="img" aria-label="DMs by Title bar chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 8 }} barSize={25} barCategoryGap={14}>
                <defs>
                  <linearGradient id="titleGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="100%" stopColor="#22c55e" stopOpacity={1}/>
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
                  animationDuration={1000}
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

export default DmsByTitleCard;
