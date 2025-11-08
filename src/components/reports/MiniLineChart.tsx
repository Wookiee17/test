import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

export type MiniLinePoint = { label: string; value: number };

type Props = {
  data: MiniLinePoint[];
  ariaLabel?: string;
  showLabels?: boolean;
};

const MiniLineChart: React.FC<Props> = ({ data, ariaLabel, showLabels = false }) => {
  return (
    <div role="img" aria-label={ariaLabel || "Trend chart"} className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: showLabels ? 20 : 0, left: 0 }}>
          <defs>
            <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="label" 
            hide={!showLabels}
            tick={{ fontSize: 10, fill: '#9ca3af' }} 
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide domain={[0, "auto"]} />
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
            itemStyle={{ color: '#7c3aed', fontSize: 11, fontWeight: 700 }}
            cursor={{ stroke: '#7c3aed', strokeWidth: 1, strokeDasharray: '3 3' }}
          />
          <Area 
            type="monotone" 
            dataKey="value" 
            stroke="#7c3aed" 
            strokeWidth={2.5} 
            fill="url(#colorValue)" 
            dot={false}
            animationDuration={1000}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MiniLineChart;
