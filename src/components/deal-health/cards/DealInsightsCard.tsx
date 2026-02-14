import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import type { DealHealthTabContent } from '@/types/dealHealth';

interface DealInsightsCardProps {
  data: DealHealthTabContent['dealInsights'];
}

const DealInsightsCard: React.FC<DealInsightsCardProps> = ({ data }) => {
  return (
    <Card>
      <CardHeader className="p-2 pb-4">
        <h3 className="text-xs font-medium">Deal Insights</h3>
      </CardHeader>
      <CardContent className="space-y-3">
        {data.length === 0 ? (
          <div className="text-xs text-teams-foreground-muted">No insights available.</div>
        ) : (
          data.map((i) => (
            <div key={i.id} className="rounded-md border border-teams-divider p-3 bg-teams-bg-secondary/40">
              <div className="text-xs font-medium text-teams-foreground">{i.title}</div>
              <div className="text-xs text-teams-foreground-muted mt-1">{i.description}</div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default DealInsightsCard;

