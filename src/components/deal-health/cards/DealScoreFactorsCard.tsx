import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import type { DealHealthTabContent } from '@/types/dealHealth';

interface DealScoreFactorsCardProps {
  data: DealHealthTabContent['dealScoreFactors'];
}

const DealScoreFactorsCard: React.FC<DealScoreFactorsCardProps> = ({ data }) => {
  return (
    <Card>
      <CardHeader className="p-2 pb-4">
        <h3 className="text-xs font-medium">Deal Score Factors</h3>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-xs text-teams-foreground-muted">Total possible score: {data.totalPossibleScore}</div>

        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-teams-foreground-muted border-b border-teams-divider">
                <th className="text-left font-medium py-2 pr-3">Dimension</th>
                <th className="text-left font-medium py-2 pr-3">Description</th>
                <th className="text-right font-medium py-2">Max</th>
              </tr>
            </thead>
            <tbody>
              {data.dimensions.map((d) => (
                <tr key={d.id} className="border-b border-teams-divider/50">
                  <td className="py-2 pr-3 font-medium text-teams-foreground whitespace-nowrap">{d.name}</td>
                  <td className="py-2 pr-3 text-teams-foreground-muted min-w-[280px]">{d.description}</td>
                  <td className="py-2 text-right text-teams-foreground">{d.maxPoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-teams-foreground">Priority Tag Buckets</div>
          <div className="space-y-2">
            {data.buckets.map((b) => (
              <div key={b.id} className="flex items-start justify-between gap-3 rounded-md border border-teams-divider p-3 bg-teams-bg-secondary/40">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-teams-foreground">{b.label}</div>
                  <div className="text-xs text-teams-foreground-muted mt-1">{b.meaning}</div>
                </div>
                <div className="text-xs text-teams-foreground-muted whitespace-nowrap">
                  {b.range.min}â€“{b.range.max}
                </div>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default DealScoreFactorsCard;

