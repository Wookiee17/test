import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { type DateRange, fetchNotesPerAccount, type NotesPerAccountResponse } from "@/lib/reportsApi";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  dateRange: DateRange;
  userId?: string;
};

const VideoNotesPerUserCard: React.FC<Props> = ({ dateRange, userId }) => {
  const [data, setData] = useState<NotesPerAccountResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchNotesPerAccount(dateRange, userId)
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
    const items = (data?.Items ?? []).filter((item) => item.TotalVideoNotes > 0);
    return items
      .sort((a, b) => b.TotalVideoNotes - a.TotalVideoNotes)
      .slice(0, 10)
      .map((item) => ({
        name: item.Account,
        value: item.TotalVideoNotes,
      }));
  }, [data]);

  const totalCount = useMemo(() => {
    return (data?.Items ?? []).reduce((sum, item) => (item.TotalVideoNotes > 0 ? sum + item.TotalVideoNotes : sum), 0);
  }, [data]);

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-[box-shadow,border-color] duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full" />
          Video Notes Per Account
        </div>
        {loading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : chartData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-teams-muted text-sm">
            No video notes data available
          </div>
        ) : (
          <>
            <div className="mb-3 text-2xl font-bold bg-gradient-to-br from-teams-foreground to-teams-muted bg-clip-text text-transparent">
              {totalCount} <span className="text-xs font-normal text-teams-muted">total video notes</span>
            </div>
            <div className="h-64 overflow-hidden" role="img" aria-label="Video Notes Per Account bar chart">
              <ResponsiveContainer width="100%" height="100%" debounce={200}>
                <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 8 }} barSize={25} barCategoryGap={14}>
                  <defs>
                    <linearGradient id="videoGradient" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity={0.8}/>
                      <stop offset="100%" stopColor="#ec4899" stopOpacity={1}/>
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
                      border: '1px solid rgba(168, 85, 247, 0.3)',
                      backgroundColor: 'transparent',
                      backdropFilter: 'none',
                      boxShadow: 'none',
                      padding: '6px 10px'
                    }}
                    labelStyle={{ color: '#9ca3af', fontSize: 10, fontWeight: 600 }}
                    itemStyle={{ color: '#a855f7', fontSize: 11, fontWeight: 700 }}
                    cursor={{ fill: 'rgba(168, 85, 247, 0.1)' }}
                  />
                  <Bar 
                    dataKey="value" 
                    fill="url(#videoGradient)" 
                    radius={[0, 6, 6, 0]} 
                    animationDuration={400}
                  >
                    <LabelList dataKey="value" position="insideRight" fill="#ffffff" fontSize={11} formatter={(v: number) => `${v}`} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VideoNotesPerUserCard;

