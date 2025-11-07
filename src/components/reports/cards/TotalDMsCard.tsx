import React, { useEffect, useMemo, useState } from "react";
import { Calendar } from "lucide-react";
import { type DateRange, fetchTotalDMsKpi, fetchTotalDMsTrend, type TotalDMsKpiResponse, type TotalDMsTrendResponse } from "@/lib/reportsApi";
import MiniLineChart, { type MiniLinePoint } from "@/components/reports/MiniLineChart";

type Props = {
  dateRange: DateRange;
};

const order: Array<keyof TotalDMsTrendResponse> = ["90Days", "30Days", "14Days", "7Days", "Yesterday"];

const TotalDMsCard: React.FC<Props> = ({ dateRange }) => {
  const [kpi, setKpi] = useState<TotalDMsKpiResponse | null>(null);
  const [trend, setTrend] = useState<TotalDMsTrendResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    Promise.all([fetchTotalDMsKpi(dateRange), fetchTotalDMsTrend()])
      .then(([k, t]) => {
        if (!mounted) return;
        setKpi(k);
        setTrend(t);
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

  const chartData: MiniLinePoint[] = useMemo(() => {
    if (!trend) return [];
    const pts: MiniLinePoint[] = [];
    for (const key of order) {
      const v = trend[key];
      if (typeof v === "number") {
        pts.push({ label: String(key), value: v });
      }
    }
    return pts;
  }, [trend]);

  const formatUtc = (iso?: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
    const day = d.toLocaleString("en-US", { day: "2-digit", timeZone: "UTC" });
    const year = d.getUTCFullYear();
    return `${month} ${day}, ${year}`;
  };

  const rangeLabel = kpi?.Range || "—";
  const rangeDates = kpi?.From && kpi?.To ? `${formatUtc(kpi.From)} – ${formatUtc(kpi.To)} UTC` : undefined;

  return (
    <div className="rounded-lg border border-teams-border bg-teams-surface p-4" aria-live="polite">
      <div className="mb-1 text-sm font-semibold">Total DMs</div>
      {loading ? (
        <>
          <div className="flex items-end justify-between">
            <div className="h-7 w-16 animate-pulse rounded bg-teams-hover" />
            <div className="w-40 h-24 animate-pulse rounded bg-teams-hover" />
          </div>
          <div className="mt-2 h-5 w-44 animate-pulse rounded-full bg-teams-hover" />
        </>
      ) : error ? (
        <div className="text-xs text-red-500">{error}</div>
      ) : (
        <>
          <div className="flex items-end justify-between">
            <div className="text-2xl font-bold">{kpi?.Count ?? "—"}</div>
            <div className="w-40">
              <MiniLineChart data={chartData} ariaLabel="Total DMs trend" />
            </div>
          </div>
          <div className="mt-2 inline-flex items-center gap-2 rounded-full bg-teams-hover px-2 py-1 text-[11px]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="font-medium">{rangeLabel}</span>
            {rangeDates && <span className="text-teams-muted">• {rangeDates}</span>}
          </div>
        </>
      )}
    </div>
  );
};

export default TotalDMsCard;
