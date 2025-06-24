import * as React from "react"
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "./chart"
import { cn } from "@/lib/utils"

interface PieChartProps extends React.HTMLAttributes<HTMLDivElement> {
  data: {
    name: string
    value: number
    color?: string
  }[]
  title?: string
  innerRadius?: number
  outerRadius?: number
  showLegend?: boolean
  className?: string
}

export function PieChart({
  data,
  title,
  innerRadius = 0,
  outerRadius = 60,
  showLegend = true,
  className,
  ...props
}: PieChartProps) {
  const chartConfig = React.useMemo(
    () =>
      data.reduce(
        (acc, item) => {
          acc[item.name] = {
            label: item.name,
            color: item.color,
          }
          return acc
        },
        {} as Record<string, { label: string; color?: string }>
      ),
    [data]
  )

  const COLORS = [
    "#0088FE", // Blue
    "#00C49F", // Teal
    "#FFBB28", // Yellow
    "#FF8042", // Orange
    "#8884D8", // Purple
    "#9E42F5", // Violet
    "#F5429E", // Pink
    "#41B883", // Green
    "#F56565", // Red
    "#4F46E5", // Indigo
  ]

  return (
    <div className={cn("w-full h-full flex flex-col", className)} {...props}>
      {title && (
        <h3 className="mb-2 text-center font-medium text-foreground">{title}</h3>
      )}
      <div className="flex-1 w-full">
        <ChartContainer config={chartConfig}>
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                labelLine={false}
                innerRadius={innerRadius}
                outerRadius={outerRadius}
                fill="#8884d8"
                dataKey="value"
                nameKey="name"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color || COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltipContent />} />
            </RechartsPieChart>
          </ResponsiveContainer>
        </ChartContainer>
      </div>
      {showLegend && (
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
          {data.map((item, index) => (
            <div key={`legend-${index}`} className="flex items-center">
              <div
                className="mr-2 h-3 w-3 rounded-sm"
                style={{ backgroundColor: item.color || COLORS[index % COLORS.length] }}
              />
              <span className="text-xs text-muted-foreground">
                {item.name} ({item.value})
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
