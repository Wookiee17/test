import React from "react";
import { DollarSign } from "lucide-react";
import { FinancialOverview } from "@/types";
import CardActions from "../ui/CardActions";

interface FinancialOverviewCardProps {
  data: FinancialOverview;
}

export default function FinancialOverviewCard({ data }: FinancialOverviewCardProps) {
  if (!data?.stock_ticker_symbol && !data?.listed_market_exchange && !data?.annual_revenue_displayed && !data?.total_funding_received && !data?.latest_funding_stage) return null;

  return (
    <div className="bg-teams p-4 rounded-lg shadow-md mb-4 border border-teams-border text-teams-foreground">
      <h2 className="text-xs font-semibold mb-3 flex items-center">
        <DollarSign className="w-5 h-5 mr-2 text-teams-accent" />
        Financial Overview
      </h2>
      <div className="space-y-4">
        {data.stock_ticker_symbol && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Stock Ticker</h3>
            <p className="text-xs text-teams-foreground">{data.stock_ticker_symbol}</p>
          </div>
        )}
        {data.listed_market_exchange && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Exchange</h3>
            <p className="text-xs text-teams-foreground">{data.listed_market_exchange}</p>
          </div>
        )}
        {data.annual_revenue_displayed && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Annual Revenue</h3>
            <p className="text-xs text-teams-foreground">{data.annual_revenue_displayed}</p>
          </div>
        )}
        {data.total_funding_received && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Total Funding</h3>
            <p className="text-xs text-teams-foreground">{data.total_funding_received}</p>
          </div>
        )}
        {data.last_funding_round_date && data.last_funding_round_date !== "0001-01-01T00:00:00Z" && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Last Funding Date</h3>
            <p className="text-xs text-teams-foreground">{data.last_funding_round_date}</p>
          </div>
        )}
        {data.latest_funding_stage && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Latest Funding Stage</h3>
            <p className="text-xs text-teams-foreground">{data.latest_funding_stage}</p>
          </div>
        )}
      </div>
      <CardActions cardName="Financial Overview" />
    </div>
  );
}
