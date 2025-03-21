import React from 'react';
import Field from './Field';
import { Competitor } from '@/types';

interface CompetitorsCardProps {
  data: Competitor[];
}

const formatCompetitor = (competitor: Competitor) => {
  const sections = [
    `Name: ${competitor.competitor_name}`,
    `Products: ${competitor.products.join(", ")}`,
    `Positioning: ${competitor.competitive_positioning}`,
    `USP: ${competitor.usp}`,
    `Features: ${competitor.features.join(", ")}`,
    `Customer Wins: ${competitor.customer_wins.join(", ")}`,
    `Strengths: ${competitor.strengths}`,
    `Weaknesses: ${competitor.weaknesses}`,
    `Pricing: ${competitor.pricing_comparison}`
  ];
  return sections.join("\n");
};

const formatCompetitors = (competitors: Competitor[]) => {
  if (!Array.isArray(competitors) || competitors.length === 0) return null;
  return competitors.map(formatCompetitor).join("\n\n");
};

export default function CompetitorsCard({ data }: CompetitorsCardProps) {
  if (!data?.length) return null;

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-lg font-semibold mb-3 text-teams-foreground">Competitors</h2>
      <div className="space-y-6">
        {data.map((competitor, index) => (
          <div key={index} className="space-y-4">
            <h3 className="text-sm font-medium text-teams-foreground">{competitor?.competitor_name}</h3>
            
            <div>
              <h4 className="text-xs text-muted-foreground mb-1">Products</h4>
              <p className="text-sm text-teams-foreground">{competitor?.products?.join(", ")}</p>
            </div>

            <div>
              <h4 className="text-xs text-muted-foreground mb-1">Positioning</h4>
              <p className="text-sm text-teams-foreground">{competitor?.competitive_positioning}</p>
            </div>

            <div>
              <h4 className="text-xs text-muted-foreground mb-1">USP</h4>
              <p className="text-sm text-teams-foreground">{competitor?.usp}</p>
            </div>

            <div>
              <h4 className="text-xs text-muted-foreground mb-1">Features</h4>
              <p className="text-sm text-teams-foreground">{competitor?.features?.join(", ")}</p>
            </div>

            <div>
              <h4 className="text-xs text-muted-foreground mb-1">Customer Wins</h4>
              <p className="text-sm text-teams-foreground">{competitor?.customer_wins?.join(", ")}</p>
            </div>

            <div>
              <h4 className="text-xs text-muted-foreground mb-1">Strengths</h4>
              <p className="text-sm text-teams-foreground">{competitor?.strengths}</p>
            </div>

            <div>
              <h4 className="text-xs text-muted-foreground mb-1">Weaknesses</h4>
              <p className="text-sm text-teams-foreground">{competitor?.weaknesses}</p>
            </div>

            <div>
              <h4 className="text-xs text-muted-foreground mb-1">Pricing</h4>
              <p className="text-sm text-teams-foreground">{competitor?.pricing_comparison}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}