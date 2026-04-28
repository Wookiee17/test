import React from "react";
import { DollarSign } from "lucide-react";
import { StockInfo } from "@/types";
import CardActions from "../ui/CardActions";

interface StockInfoCardProps {
  data: StockInfo;
}

export default function StockInfoCard({ data }: StockInfoCardProps) {
  // Check if there's any stock data to display
  const hasData = data && (
    Object.keys(data.ticker_info?.stock_ticker_symbols ?? {}).length > 0 ||
    data.market_performance?.market_cap !== "" ||
    data.market_performance?.current_price !== "" ||
    data.market_performance?.week_high_52 !== "" ||
    data.market_performance?.week_low_52 !== "" ||
    Object.keys(data.investor_details?.major_shareholders ?? {}).length > 0 ||
    data.investor_details?.institutional_investors !== "" ||
    data.dividend_info?.dividend_yield !== "" ||
    data.dividend_info?.dividend_payout_ratio !== "" ||
    data.dividend_info?.stock_buyback_programs !== "" ||
    data.financial_health?.debt !== "" ||
    data.financial_health?.total_liabilities !== "" ||
    Object.keys(data.financial_health?.credit_ratings ?? {}).length > 0 ||
    data.strategic_moves?.recent_activities !== "" ||
    data.investment_info?.['r&d_expenditures'] !== "" ||
    data.investment_info?.capital_investments !== ""
  );

  if (!hasData) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 flex items-center text-teams-foreground">
        <DollarSign className="w-4 h-4 mr-2 text-teams-accent" />
        Stock Information
      </h2>
      <div className="space-y-4">
        {/* Ticker Info */}
        {Object.keys(data.ticker_info?.stock_ticker_symbols ?? {}).length > 0 && (
          <div>
            <h3 className="text-sm text-muted-foreground mb-1">Stock Symbols</h3>
            <div className="space-y-1">
              {Object.entries(data.ticker_info?.stock_ticker_symbols ?? {}).map(([exchange, symbol]) => (
                <p key={exchange} className="text-xs text-teams-foreground">
                  <span className="font-medium">{exchange?.toUpperCase()}</span>: {symbol}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Market Performance */}
        {(data.market_performance.market_cap !== "" || data.market_performance.current_price !== "") && (
          <div>
            <h3 className="text-sm text-muted-foreground mb-1">Market Performance</h3>
            <div className="space-y-1">
              {data?.market_performance?.market_cap && (
                <p className="text-xs text-teams-foreground">
                  <span className="font-medium">Market Cap:</span> {data?.market_performance?.market_cap}
                </p>
              )}
              {data?.market_performance?.current_price && (
                <p className="text-xs text-teams-foreground">
                  <span className="font-medium">Current Price:</span> {data?.market_performance?.current_price}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Latest Quarterly Report */}
        {data?.financial_reports?.quarterly_reports?.length > 0 && (
          <div>
            <h3 className="text-sm text-muted-foreground mb-1">Latest Quarterly Report</h3>
            <div className="space-y-1">
              {Object.entries(data?.financial_reports?.quarterly_reports[0]).map(([key, value]) => {
                if (key !== "report_link" && value) {
                  return (
                    <p key={key} className="text-xs text-teams-foreground">
                      <span className="font-medium">
                        {key.split("_").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")}:
                      </span>{" "}
                      {value}
                    </p>
                  );
                }
                return null;
              })}
              {data?.financial_reports?.quarterly_reports[0]?.report_link && (
                <a
                  href={data?.financial_reports?.quarterly_reports[0]?.report_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-teams-accent hover:underline inline-flex items-center mt-2"
                >
                  View Full Report
                </a>
              )}
            </div>
          </div>
        )}

        {/* Strategic Moves */}
        {data?.strategic_moves?.recent_activities !== "" && (
          <div>
            <h3 className="text-sm text-muted-foreground mb-1">Strategic Moves</h3>
            <p className="text-xs text-teams-foreground">{data?.strategic_moves?.recent_activities}</p>
          </div>
        )}
      </div>
      <CardActions cardName="Stock Information" />
    </div>
  );
}

