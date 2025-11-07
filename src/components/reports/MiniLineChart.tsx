import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export type MiniLinePoint = { label: string; value: number };

type Props = {
  data: MiniLinePoint[];
  ariaLabel?: string;
};

const MiniLineChart: React.FC<Props> = ({ data, ariaLabel }) => {
  return (
    <div role="img" aria-label={ariaLabel || "Trend chart"} className="h-24">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
          <XAxis dataKey="label" hide tick={{ fontSize: 10 }} />
          <YAxis hide domain={[0, "auto"]} />
          <Tooltip wrapperClassName="text-xs" contentStyle={{ borderRadius: 6 }} />
          <Line type="monotone" dataKey="value" stroke="#7c3aed" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MiniLineChart;
