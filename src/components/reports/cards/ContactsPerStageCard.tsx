import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, Legend, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchContactsPerStage, type ContactsPerStageResponse, type DateRange } from "@/lib/reportsApi";
import { Skeleton } from "@/components/ui/skeleton";

type Props = { dateRange: DateRange; userId?: string };

const ContactsPerStageCard: React.FC<Props> = ({ dateRange, userId }) => {
  const [data, setData] = useState<ContactsPerStageResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchContactsPerStage(dateRange, userId)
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
    const items = data?.Items || [];
    const sorted = [...items].sort((a, b) => ((b.Green ?? 0) + (b.Yellow ?? 0) + (b.Red ?? 0)) - ((a.Green ?? 0) + (a.Yellow ?? 0) + (a.Red ?? 0))).slice(0, 10);
    return sorted.map((x) => ({
      name: x.Name || "—",
      Green: x.Green ?? 0,
      Yellow: x.Yellow ?? 0,
      Red: x.Red ?? 0,
      Total: (x.Green ?? 0) + (x.Yellow ?? 0) + (x.Red ?? 0),
    }));
  }, [data]);

  return (
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-[box-shadow,border-color] duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-orange-500 to-red-500 rounded-full" />
          Contacts per Stage
        </div>
        {loading ? (
          <Skeleton className="h-72 w-full rounded-lg" />
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : chartData.length === 0 ? (
          <div className="text-xs text-teams-muted bg-teams-hover/30 px-3 py-2 rounded-lg">No data available</div>
        ) : (
          <div className="h-72 overflow-hidden" role="img" aria-label="Contacts per Stage stacked bar chart">
            <ResponsiveContainer width="100%" height="100%" debounce={200}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 24, top: 8, bottom: 8 }} barSize={25} barCategoryGap={14}>
                <defs>
                  <linearGradient id="contactsGreenGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.85} />
                    <stop offset="100%" stopColor="#22c55e" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="contactsYellowGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#fbbf24" stopOpacity={0.85} />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={1} />
                  </linearGradient>
                  <linearGradient id="contactsRedGradient" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#f97373" stopOpacity={0.85} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={1} />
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
                    border: '1px solid rgba(124, 58, 237, 0.3)',
                    backgroundColor: 'transparent',
                    backdropFilter: 'none',
                    boxShadow: 'none',
                    padding: '6px 10px'
                  }}
                  labelStyle={{ color: '#9ca3af', fontSize: 10, fontWeight: 600 }}
                  cursor={{ fill: 'rgba(124, 58, 237, 0.05)' }}
                />
                <Legend 
                  wrapperStyle={{ fontSize: 11, paddingTop: 16 }} 
                  iconType="circle"
                />
                <Bar 
                  dataKey="Green" 
                  stackId="a" 
                  fill="url(#contactsGreenGradient)" 
                  radius={[0, 0, 0, 0]} 
                  animationDuration={400}
                >
                  <LabelList dataKey="Green" position="insideRight" fill="#ffffff" fontSize={11} formatter={(v: number) => `${v}`} />
                </Bar>
                <Bar 
                  dataKey="Yellow" 
                  stackId="a" 
                  fill="url(#contactsYellowGradient)" 
                  radius={[0, 0, 0, 0]} 
                  animationDuration={400}
                  animationBegin={100}
                >
                  <LabelList dataKey="Yellow" position="insideRight" fill="#ffffff" fontSize={11} formatter={(v: number) => `${v}`} />
                </Bar>
                <Bar 
                  dataKey="Red" 
                  stackId="a" 
                  fill="url(#contactsRedGradient)" 
                  radius={[0, 6, 6, 0]} 
                  animationDuration={400}
                  animationBegin={200}
                >
                  <LabelList dataKey="Red" position="insideRight" fill="#ffffff" fontSize={11} formatter={(v: number) => `${v}`} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactsPerStageCard;
