import React, { useEffect, useMemo, useState } from "react";
import { Calendar } from "lucide-react";
import { type DateRange, fetchTotalDMsKpi, fetchTotalDMsTrend, type TotalDMsKpiResponse, type TotalDMsTrendResponse } from "@/lib/reportsApi";
import MiniLineChart, { type MiniLinePoint } from "@/components/reports/MiniLineChart";
import { Skeleton } from "@/components/ui/skeleton";

type Props = {
  dateRange: DateRange;
  userId?: string;
};

const order: Array<keyof TotalDMsTrendResponse> = ["90Days", "30Days", "14Days", "7Days", "Yesterday"];

const labelMap: Record<keyof TotalDMsTrendResponse, string> = {
  "90Days": "90d",
  "30Days": "30d",
  "14Days": "14d",
  "7Days": "7d",
  "Yesterday": "1d"
};

const getComparisonLabel = (dateRange: DateRange, trendDirection: { change: number; percentChange: string; isPositive: boolean } | null) => {
  switch (dateRange.preset) {
    case "daily":
      return trendDirection ? `vs yesterday (${trendDirection.percentChange}%)` : "vs yesterday";
    case "weekly":
      return trendDirection ? `vs last week (${trendDirection.percentChange}%)` : "vs last week";
    case "monthly":
      return trendDirection ? `vs last month (${trendDirection.percentChange}%)` : "vs last month";
    case "lifetime":
      return trendDirection ? `vs last 7 days (${trendDirection.percentChange}%)` : "vs last 7 days";
    case "custom":
      return trendDirection ? `vs last 7 days (${trendDirection.percentChange}%)` : "vs last 7 days";
    default:
      return trendDirection ? `vs last 7 days (${trendDirection.percentChange}%)` : "vs last 7 days";
  }
};

const TotalDMsCard: React.FC<Props> = ({ dateRange, userId }) => {
  const [kpi, setKpi] = useState<TotalDMsKpiResponse | null>(null);
  const [trend, setTrend] = useState<TotalDMsTrendResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(null);
    Promise.all([fetchTotalDMsKpi(dateRange, userId), fetchTotalDMsTrend(userId)])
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
  }, [dateRange, userId]);

  const chartData: MiniLinePoint[] = useMemo(() => {
    if (!trend) return [];
    const pts: MiniLinePoint[] = [];
    for (const key of order) {
      const v = trend[key];
      if (typeof v === "number") {
        pts.push({ label: labelMap[key], value: v });
      }
    }
    return pts;
  }, [trend]);

  const trendDirection = useMemo(() => {
    if (!trend) return null;

    let current: number | undefined;
    let previous: number | undefined;

    switch (dateRange.preset) {
      case "daily":
        current = trend.Yesterday;
        previous = trend["7Days"];
        break;
      case "weekly":
        current = trend["7Days"];
        previous = trend["14Days"];
        break;
      case "monthly":
      case "lifetime":
      case "custom":
        current = trend["30Days"];
        previous = trend["90Days"];
        break;
      default:
        current = trend.Yesterday;
        previous = trend["7Days"];
        break;
    }

    if (
      typeof current !== "number" ||
      typeof previous !== "number" ||
      !isFinite(current) ||
      !isFinite(previous) ||
      previous === 0
    ) {
      return null;
    }

    const change = current - previous;
    const percentChange = ((change / previous) * 100).toFixed(1);
    return { change, percentChange, isPositive: change >= 0 };
  }, [trend, dateRange.preset]);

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
    <div className="group relative rounded-xl border border-teams-border/50 bg-gradient-to-br from-teams-surface to-teams-surface/50 p-5 shadow-lg hover:shadow-xl transition-[box-shadow,border-color] duration-300 hover:border-teams-accent/30" aria-live="polite">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-teams-accent/5 to-transparent rounded-full blur-2xl" />
      <div className="relative">
        <div className="mb-2 text-sm font-semibold text-teams-muted flex items-center gap-2">
          <div className="w-1 h-4 bg-gradient-to-b from-cyan-500 to-blue-500 rounded-full" />
          Total DMs
        </div>
        {loading ? (
          <>
            <div className="flex items-end justify-between">
              <Skeleton className="h-9 w-20 rounded-lg" />
              <Skeleton className="w-40 h-28 rounded-lg" />
            </div>
            <Skeleton className="mt-3 h-6 w-48 rounded-full" />
          </>
        ) : error ? (
          <div className="text-xs text-red-500 bg-red-500/10 px-3 py-2 rounded-lg">{error}</div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="text-4xl font-bold bg-gradient-to-br from-teams-foreground to-teams-muted bg-clip-text text-transparent">
                  {kpi?.Count ?? "—"}
                </div>
                <div className="text-xs text-teams-muted mt-1">messages sent</div>
                {trendDirection && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs">
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-md ${
                      trendDirection.isPositive 
                        ? 'bg-green-500/10 text-green-500' 
                        : 'bg-red-500/10 text-red-500'
                    }`}>
                      <span className="font-semibold">{trendDirection.isPositive ? '+' : ''}{trendDirection.percentChange}%</span>
                    </div>
                    <span className="text-teams-muted">overall change vs last 7 days</span>
                  </div>
                )}
              </div>
            </div>
            <div className="mt-4">
              <div className="text-[10px] text-teams-muted font-medium mb-2">Trend over time</div>
              <div className="h-32">
                <MiniLineChart data={chartData} ariaLabel="Total DMs trend" showLabels />
              </div>
            </div>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-teams-hover/50 px-3 py-1.5 text-[11px] border border-teams-border/30">
              <Calendar className="h-3.5 w-3.5 text-teams-accent" aria-hidden="true" />
              <span className="font-semibold text-teams-foreground">{rangeLabel}</span>
              {rangeDates && <span className="text-teams-muted">• {rangeDates}</span>}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default TotalDMsCard;
