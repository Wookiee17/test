import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { fetchDmsPerAccount, type DateRange, type DmsPerAccountResponse } from "@/lib/reportsApi";

type Props = {
  dateRange: DateRange;
};

const DmsPerAccountCard: React.FC<Props> = ({ dateRange }) => {
  const [data, setData] = useState<DmsPerAccountResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    fetchDmsPerAccount(dateRange)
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
    const sorted = [...items].sort((a, b) => b.Count - a.Count).slice(0, 10);
    return sorted.map((x) => ({ name: x.Account || "—", value: x.Count }));
  }, [data]);

  return (
    <div className="rounded-lg border border-teams-border bg-teams-surface p-4" aria-live="polite">
      <div className="mb-2 text-sm font-semibold">DMs per Account</div>
      {loading ? (
        <div className="h-56 w-full animate-pulse rounded bg-border/60" />
      ) : error ? (
        <div className="text-xs text-red-500">{error}</div>
      ) : chartData.length === 0 ? (
        <div className="text-xs text-teams-muted">No data</div>
      ) : (
        <div className="h-56" role="img" aria-label="DMs per Account bar chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 8, top: 8, bottom: 8 }}>
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={140} tick={{ fontSize: 12 }} />
              <Tooltip wrapperClassName="text-xs" contentStyle={{ borderRadius: 6 }} />
              <Bar dataKey="value" fill="#0ea5e9" radius={[4, 4, 4, 4]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default DmsPerAccountCard;
