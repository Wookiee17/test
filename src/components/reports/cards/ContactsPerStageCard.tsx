import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, Legend, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchContactsPerStage, type ContactsPerStageResponse, type DateRange } from "@/lib/reportsApi";

type Props = { dateRange: DateRange };

const ContactsPerStageCard: React.FC<Props> = ({ dateRange }) => {
  const [data, setData] = useState<ContactsPerStageResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchContactsPerStage(dateRange)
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
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-all duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-3 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-orange-500 to-red-500 rounded-full" />
          Contacts per Stage
        </div>
        {loading ? (
          <div className="h-72 w-full animate-pulse rounded-lg bg-teams-hover/50" />
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : chartData.length === 0 ? (
          <div className="text-xs text-teams-muted bg-teams-hover/30 px-3 py-2 rounded-lg">No data available</div>
        ) : (
          <div className="h-72" role="img" aria-label="Contacts per Stage stacked bar chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 8, top: 8, bottom: 8 }} barSize={25} barCategoryGap={14}>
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
                  fill="#10b981" 
                  radius={[0, 6, 6, 0]} 
                  animationDuration={1000}
                />
                <Bar 
                  dataKey="Yellow" 
                  stackId="a" 
                  fill="#f59e0b" 
                  radius={[0, 6, 6, 0]} 
                  animationDuration={1000}
                  animationBegin={200}
                />
                <Bar 
                  dataKey="Red" 
                  stackId="a" 
                  fill="#ef4444" 
                  radius={[0, 6, 6, 0]} 
                  animationDuration={1000}
                  animationBegin={400}
                />
                {/* Invisible bar to render total labels at end of each stacked bar */}
                <Bar dataKey="Total" fill="transparent">
                  <LabelList dataKey="Total" position="right" fill="#9ca3af" fontSize={11} formatter={(v: number) => `${v}`} />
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
