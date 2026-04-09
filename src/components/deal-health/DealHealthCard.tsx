import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { HeartPulse, Loader2 } from 'lucide-react';
import DealHealthRing from './DealHealthRing';
import { useDealScore } from './hooks/useDealScore';
import type { DealHealthRingSegment } from '@/types/dealHealth';

interface DealHealthCardProps {
  dealId?: string | null;
  onDealHealthClick?: () => void;
}

const DealHealthCard: React.FC<DealHealthCardProps> = ({ dealId, onDealHealthClick }) => {
  const { score, status, isLoading } = useDealScore(dealId);
  const isClickable = typeof onDealHealthClick === 'function';

  if (isLoading) {
    return (
      <Card className="transition-colors">
        <CardHeader className="p-2 pb-4">
          <h3 className="text-xs font-medium flex items-center">
            <HeartPulse className="w-4 h-4 mr-2 text-teams-accent" /> Deal Health
          </h3>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-teams-accent" />
        </CardContent>
      </Card>
    );
  }

  if (!score) {
    return (
      <Card className="transition-colors">
        <CardHeader className="p-2 pb-4">
          <h3 className="text-xs font-medium flex items-center">
            <HeartPulse className="w-4 h-4 mr-2 text-teams-accent" /> Deal Health
          </h3>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-teams-foreground-muted">
            {status === 'closed_won' ? 'Deal closed (Won)' :
             status === 'closed_lost' ? 'Deal closed (Lost)' :
             'Score pending — trigger scoring to compute.'}
          </div>
        </CardContent>
      </Card>
    );
  }

  const segments: [DealHealthRingSegment, DealHealthRingSegment, DealHealthRingSegment] = [
    {
      id: 'outer',
      label: 'Momentum',
      value: score.stageVelocityScore,
      tooltip: {
        title: 'Momentum',
        lines: [`Stage + close-date proximity: ${Math.round(score.stageVelocityScore)}%`],
      },
    },
    {
      id: 'middle',
      label: 'Engagement',
      value: score.engagementQualityScore,
      tooltip: {
        title: 'Engagement',
        lines: [`Emails, meetings, calls: ${Math.round(score.engagementQualityScore)}%`],
      },
    },
    {
      id: 'inner',
      label: 'Risk',
      value: score.riskScore,
      tooltip: {
        title: 'Risk',
        lines: [
          `${score.riskScore >= 70 ? 'Low' : score.riskScore >= 40 ? 'Medium' : 'High'} risk`,
          `Score: ${Math.round(score.riskScore)}%`,
          ...(score.ghostFlag?.isFlagged ? ['⚠ Ghost risk detected'] : []),
        ],
      },
    },
  ];

  const deltaLabel = score.scoreDelta != null
    ? (score.scoreDelta >= 0 ? `+${score.scoreDelta.toFixed(1)}` : score.scoreDelta.toFixed(1))
    : null;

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
        <h3 className="text-xs font-medium flex items-center">
          <HeartPulse className="w-4 h-4 mr-2 text-teams-accent" /> Deal Health
        </h3>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <div className="text-2xl font-bold text-teams-foreground">
              {Math.round(score.compositeScore)}
            </div>
            <div className="text-xs font-semibold text-teams-foreground">
              Grade: {score.grade}
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${
                  score.statusLabel === 'high_priority'
                    ? 'bg-green-100 text-green-700'
                    : score.statusLabel === 'medium_priority'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-red-100 text-red-700'
                }`}
              >
                {score.statusLabel === 'high_priority'
                  ? 'High Priority'
                  : score.statusLabel === 'medium_priority'
                  ? 'Medium'
                  : 'Low Priority'}
              </span>
              {deltaLabel && (
                <span
                  className={`text-[10px] font-medium ${
                    (score.scoreDelta ?? 0) >= 0 ? 'text-green-600' : 'text-red-500'
                  }`}
                >
                  {deltaLabel}
                </span>
              )}
            </div>
            {score.ghostFlag?.isFlagged && (
              <div className="flex items-center gap-1 mt-1">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                </span>
                <span className="text-[10px] text-red-600 font-medium">Ghost Risk</span>
              </div>
            )}
          </div>
          <div className="flex-shrink-0">
            <DealHealthRing segments={segments} />
          </div>
        </div>
        <div className="text-xs text-teams-foreground-muted">
          Hover a ring segment for details.{isClickable ? ' Click to open Deal Health.' : ''}
        </div>
      </CardContent>
    </Card>
  );
};

export default DealHealthCard;
