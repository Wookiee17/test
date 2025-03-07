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
      <Field 
        label="Target Market" 
        value={data.target_market} 
      />
      <Field 
        label="Industry Reports & Research" 
        value={data.industry_reports_research} 
      />
      <Field 
        label="Market Share Analysis" 
        value={data.market_share_analysis} 
      />
      <Field 
        label="Market Challenges" 
        value={data.market_challenges} 
      />
      <Field 
        label="Market Opportunities" 
        value={data.market_opportunities} 
      />
      <Field 
        label="Citations" 
        value={data.citations && data.citations.length > 0 ? data.citations.join(", ") : null} 
      />
    </div>
  );
}