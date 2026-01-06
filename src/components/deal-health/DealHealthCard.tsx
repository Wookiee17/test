import React, { useMemo } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { getDealHealthForDeal } from '@/utils/dealHealthMock';
import type { DealHealthModel } from '@/types/dealHealth';
import { HeartPulse } from 'lucide-react';
import DealHealthRing from './DealHealthRing';

interface DealHealthCardProps {
  dealId?: string | null;
  onDealHealthClick?: () => void;
}

const DealHealthCard: React.FC<DealHealthCardProps> = ({ dealId, onDealHealthClick }) => {
  const dealHealth: DealHealthModel = useMemo(() => getDealHealthForDeal(dealId), [dealId]);
  const isClickable = typeof onDealHealthClick === 'function';

  const labelText = dealHealth.overall.score <= 78 ? 'Grade: B+' : dealHealth.overall.label;

  return (
    <Card
      className={
        isClickable
          ? 'cursor-pointer hover:bg-teams-hover transition-colors'
          : 'transition-colors'
      }
      onClick={onDealHealthClick}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (!isClickable) return;
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onDealHealthClick?.();
        }
      }}
    >
      <CardHeader className="p-2 pb-4">
        <h3 className="text-sm font-medium flex items-center">
          <HeartPulse className="w-4 h-4 mr-2 text-teams-accent" /> Deal Health
        </h3>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-2xl font-semibold text-teams-foreground">{dealHealth.overall.score}</div>
            <div className="text-xs text-teams-foreground-muted">{labelText}</div>
          </div>
          <div className="flex-shrink-0">
            <DealHealthRing segments={dealHealth.ring.segments} />
          </div>
        </div>
        <div className="text-xs text-teams-foreground-muted">
          Hover a segment for details.{isClickable ? ' Click to open Deal Health.' : ''}
        </div>
      </CardContent>
    </Card>
  );
};

export default DealHealthCard;
