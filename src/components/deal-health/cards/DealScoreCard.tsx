import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { DealHealthTabContent, DealHealthPriorityBucket } from '@/types/dealHealth';

const bucketLabel: Record<DealHealthPriorityBucket, string> = {
  high: 'High Priority',
  medium: 'Medium Priority',
  low: 'Low Priority',
};

const bucketClass: Record<DealHealthPriorityBucket, string> = {
  high: 'bg-teams-selected text-white',
  medium: 'bg-teams-accent text-teams-foreground',
  low: 'bg-teams-bg-secondary text-teams-foreground',
};

interface DealScoreCardProps {
  data: DealHealthTabContent['dealScore'];
}

const DealScoreCard: React.FC<DealScoreCardProps> = ({ data }) => {
  const badgeLabel = data.score <= 78 ? 'Grade: B+' : bucketLabel[data.bucketId];

  return (
    <Card>
      <CardHeader className="p-2 pb-4">
        <h3 className="text-xs font-medium">Deal Score</h3>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-3xl font-semibold text-teams-foreground">{data.score}</div>
            <div className="text-xs text-teams-foreground-muted">Score (out of 100)</div>
          </div>
          <Badge className={`${bucketClass[data.bucketId]}`}>{badgeLabel}</Badge>
        </div>
        <div className="text-xs text-teams-foreground-muted">{data.summary}</div>
      </CardContent>
    </Card>
  );
};

export default DealScoreCard;

