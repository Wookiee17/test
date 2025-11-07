import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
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
    }));
  }, [data]);

  return (
    <div className="rounded-lg border border-teams-border bg-teams-surface p-4" aria-live="polite">
      <div className="mb-2 text-sm font-semibold">Contacts per Stage</div>
      {loading ? (
        <div className="h-64 w-full animate-pulse rounded bg-border/60" />
      ) : error ? (
        <div className="text-xs text-red-500">{error}</div>
      ) : chartData.length === 0 ? (
        <div className="text-xs text-teams-muted">No data</div>
      ) : (
        <div className="h-64" role="img" aria-label="Contacts per Stage stacked bar chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 12 }} />
              <Tooltip wrapperClassName="text-xs" contentStyle={{ borderRadius: 6 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="Green" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Yellow" stackId="a" fill="#f59e0b" radius={[0, 0, 0, 0]} />
              <Bar dataKey="Red" stackId="a" fill="#ef4444" radius={[0, 0, 4, 4]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default ContactsPerStageCard;
