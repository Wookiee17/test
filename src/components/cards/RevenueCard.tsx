import React from "react";
import { DollarSign } from "lucide-react";
import { FinancialOverview } from "@/types";

interface RevenueCardProps {
  data: FinancialOverview;
}

export default function RevenueCard({ data }: RevenueCardProps) {
  if (!data || !data.total_funding_received) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-lg font-semibold mb-3 flex items-center text-teams-foreground">
        <DollarSign className="w-5 h-5 mr-2 text-teams-accent" />
        Revenue
      </h2>
      <div className="space-y-2">
        <div className="text-teams-muted">
          <span className="font-medium text-teams-foreground">Total Funding Received: </span>
          {data.total_funding_received}
        </div>
      </div>
    </div>
  );
}