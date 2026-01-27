import { YahooFinanceStockData } from "@/utils/indexedDB";
import { DollarSign, IndianRupee, Euro, PoundSterling, JapaneseYen } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import CardActions from "../ui/CardActions";
import { useMemo, useState } from "react";

interface StockGraphCardProps {
  stockData?: YahooFinanceStockData;
}

export default function StockGraphCard({ stockData }: StockGraphCardProps) {
  if (!stockData?.data?.body || Object.keys(stockData.data.body).length === 0) {
    return null;
  }

  const [timelineMonths, setTimelineMonths] = useState<6 | 12 | 24>(6);

  const selectedIntervalClass =
    "bg-teams-icon-hover text-white border-teams-icon-hover";
  const unselectedIntervalClass =
    "border-teams-border text-teams-foreground hover:bg-teams-hover";

  // Get currency from API response
  const currencyCode = (stockData.data.meta.currency || "USD").toUpperCase();
  const currencySymbolMap: Record<string, string> = {
    USD: "$",
    INR: "â‚¹",
    EUR: "â‚¬",
    GBP: "Â£",
    JPY: "Â¥",
    AUD: "A$",
    CAD: "C$",
    CNY: "Â¥",
    HKD: "HK$",
    SGD: "S$",
    CHF: "CHF",
  };
  const currencySymbol = currencySymbolMap[currencyCode] || currencyCode;

  // Choose a currency icon for the header
  const CurrencyIcon = (() => {
    switch (currencyCode) {
      case "INR":
        return IndianRupee;
      case "EUR":
        return Euro;
      case "GBP":
        return PoundSterling;
      case "JPY":
        return JapaneseYen;
      case "USD":
      default:
        return DollarSign;
    }
  })();

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return new Intl.DateTimeFormat('en-US', { 
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  const formatTooltipDate = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return new Intl.DateTimeFormat('en-US', { 
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  };

  // Convert timestamp data to chart format
  const timestamps = useMemo(
    () => Object.keys(stockData.data.body).map(Number).sort((a, b) => a - b),
    [stockData]
  );

  const cutoffTimestamp = useMemo(() => {
    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setMonth(cutoff.getMonth() - timelineMonths);
    return Math.floor(cutoff.getTime() / 1000);
  }, [timelineMonths]);

  const filteredTimestamps = useMemo(() => {
    const filtered = timestamps.filter((t) => t >= cutoffTimestamp);
    return filtered.length > 0 ? filtered : timestamps;
  }, [timestamps, cutoffTimestamp]);

  const chartData = useMemo(
    () =>
      filteredTimestamps.map((timestamp) => ({
        date: formatDate(timestamp),
        close: Number(stockData.data.body[timestamp].close.toFixed(2)),
        timestamp,
      })),
    [filteredTimestamps, stockData]
  );

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-xs font-semibold flex items-center text-teams-foreground">
          <CurrencyIcon className="w-4 h-4 mr-2 text-teams-icon-hover" />
          Stock Price
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTimelineMonths(6)}
            className={`px-2 py-1 rounded text-xs border ${
              timelineMonths === 6 ? selectedIntervalClass : unselectedIntervalClass
            }`}
          >
            6M
          </button>
          <button
            type="button"
            onClick={() => setTimelineMonths(12)}
            className={`px-2 py-1 rounded text-xs border ${
              timelineMonths === 12 ? selectedIntervalClass : unselectedIntervalClass
            }`}
          >
            12M
          </button>
          <button
            type="button"
            onClick={() => setTimelineMonths(24)}
            className={`px-2 py-1 rounded text-xs border ${
              timelineMonths === 24 ? selectedIntervalClass : unselectedIntervalClass
            }`}
          >
            24M
          </button>
        </div>
      </div>
      <div className="space-y-4">
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%" debounce={1}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--teams-divider)" />
              <XAxis
                dataKey="date"
                type="category"
                tick={(props) => {
                  const { x, y, payload } = props;
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        x={0}
                        y={0}
                        dy={16}
                        textAnchor="end"
                        transform="rotate(-45)"
                        fill="var(--teams-foreground)"
                        style={{ fontSize: '11px' }}
                      >
                        {payload.value}
                      </text>
                    </g>
                  );
                }}
                height={65}
                interval={Math.ceil(chartData.length / 6)}
                padding={{ left: 20, right: 20 }}
                stroke="var(--teams-divider)"
                allowDataOverflow={true}
              />
              <YAxis 
                tick={(props) => {
                  const { x, y, payload } = props;
                  return (
                    <g transform={`translate(${x},${y})`}>
                      <text
                        x={0}
                        y={0}
                        dx={-10}
                        textAnchor="end"
                        fill="var(--teams-foreground)"
                        style={{ fontSize: '11px' }}
                      >
                        {currencySymbol}{Number(payload.value).toFixed(2)}
                      </text>
                    </g>
                  );
                }}
                domain={['auto', 'auto']}
                width={70}
                stroke="var(--teams-divider)"
              />
              <Tooltip
                labelFormatter={(label, payload) => {
                  if (payload && payload[0]) {
                    const timestamp = payload[0].payload.timestamp;
                    return formatTooltipDate(timestamp);
                  }
                  return label;
                }}
                formatter={(value: number) => [`${currencySymbol}${value.toFixed(2)}`, 'Price']}
              />
              <Line
                type="monotone"
                dataKey="close"
                stroke="#6264A7"
                strokeWidth={2}
                dot={false}
                name="Close Price"
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <CardActions cardName="Stock Price" />
    </div>
  );
}

