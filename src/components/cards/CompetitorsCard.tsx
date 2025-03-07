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
      <Field 
        label="Competitor Analysis" 
        value={formatCompetitors(data)} 
      />
    </div>
  );
}