import React from "react";
import { DollarSign } from "lucide-react";
import { FinancialOverview } from "@/types";
import CardActions from "../ui/CardActions";

interface RevenueCardProps {
  data: FinancialOverview;
}

export default function RevenueCard({ data }: RevenueCardProps) {
  if (!data || !data.total_funding_received) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <DollarSign className="w-4 h-4 mr-2 text-teams-accent" />
        Revenue
      </h2>
      <div className="space-y-4">
        <div>
          <h3 className="text-sm text-muted-foreground mb-1">Total Funding Received</h3>
          <p className="text-xs text-teams-foreground">{data?.total_funding_received}</p>
        </div>
      </div>
      <CardActions cardName="Revenue" />
    </div>
  );
}
