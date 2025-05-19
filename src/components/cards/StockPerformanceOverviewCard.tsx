import React from "react";
import { TrendingUp } from "lucide-react";

interface StockPerformanceOverviewCardProps {
  data?: string[];
}

export default function StockPerformanceOverviewCard({ data }: StockPerformanceOverviewCardProps) {
  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <TrendingUp className="w-5 h-5 mr-2 text-teams-accent" />
        Stock Performance Overview
      </h2>
      {data && data.length > 0 ? (
        <div className="space-y-3 text-teams-foreground">
          {data.map((paragraph, index) => (
            <p key={index} className="text-sm">
              {paragraph}
            </p>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center h-10 text-muted-foreground text-sm">
          Stock performance overview will be available soon
        </div>
      )}
    </div>
  );
}
