import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { DealHealthTabContent, DealHealthPriorityBucket } from '@/types/dealHealth';

const priorityLabel: Record<DealHealthPriorityBucket, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const priorityClass: Record<DealHealthPriorityBucket, string> = {
  high: 'bg-teams-selected text-white',
  medium: 'bg-teams-accent text-teams-foreground',
  low: 'bg-teams-bg-secondary text-teams-foreground',
};

interface GuidedActionsCardProps {
  data: DealHealthTabContent['guidedActions'];
}

const GuidedActionsCard: React.FC<GuidedActionsCardProps> = ({ data }) => {
  return (
    <Card>
      <CardHeader className="p-2 pb-4">
        <h3 className="text-xs font-medium">Guided Actions</h3>
      </CardHeader>
      <CardContent className="space-y-3">
        {data.length === 0 ? (
          <div className="text-xs text-teams-foreground-muted">No guided actions available.</div>
        ) : (
          data.map((a) => (
            <div key={a.id} className="rounded-md border border-teams-divider p-3 bg-teams-bg-secondary/40">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-teams-foreground">{a.title}</div>
                  <div className="text-xs text-teams-foreground-muted mt-1">{a.description}</div>
                </div>
                <Badge className={`text-xs ${priorityClass[a.priority]}`}>{priorityLabel[a.priority]}</Badge>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default GuidedActionsCard;

