import React from 'react';
import Field from './Field';
import { MarketAnalysis } from '@/types';

interface MarketAnalysisCardProps {
  data: MarketAnalysis;
}

export default function MarketAnalysisCard({ data }: MarketAnalysisCardProps) {
  if (!data) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Market Analysis</h2>
      <div className="space-y-4">
        {data?.target_market && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Target Market</h3>
            <p className="text-sm text-teams-foreground">{data?.target_market}</p>
          </div>
        )}

        {data?.industry_reports_research && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Industry Reports & Research</h3>
            <p className="text-sm text-teams-foreground">{data?.industry_reports_research}</p>
          </div>
        )}

        {data?.market_share_analysis && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Market Share Analysis</h3>
            <p className="text-sm text-teams-foreground">{data?.market_share_analysis}</p>
          </div>
        )}

        {data?.market_challenges && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Market Challenges</h3>
            <p className="text-sm text-teams-foreground">{data?.market_challenges}</p>
          </div>
        )}

        {data?.market_opportunities && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Market Opportunities</h3>
            <p className="text-sm text-teams-foreground">{data?.market_opportunities}</p>
          </div>
        )}

        {data?.citations && data?.citations?.length > 0 && (
          <div>
            <h3 className="text-xs text-muted-foreground mb-1">Citations</h3>
            <p className="text-sm text-teams-foreground">{data?.citations?.join(", ")}</p>
          </div>
        )}
      </div>
    </div>
  );
}