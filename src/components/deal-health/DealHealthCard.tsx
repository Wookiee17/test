import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { HeartPulse, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import DealHealthRing from './DealHealthRing';
import { useDealScore } from './hooks/useDealScore';
import type { DealHealthRingSegment } from '@/types/dealHealth';

interface DealHealthCardProps {
  dealId?: string | null;
  onDealHealthClick?: () => void;
  onShowSampleDealHealth?: () => void;
}

const DealHealthCard: React.FC<DealHealthCardProps> = ({ dealId, onDealHealthClick, onShowSampleDealHealth }) => {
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
    const isPending = status !== 'closed_won' && status !== 'closed_lost';
    return (
      <Card className="transition-colors">
        <CardHeader className="p-2 pb-4">
          <h3 className="text-xs font-medium flex items-center">
            <HeartPulse className="w-4 h-4 mr-2 text-teams-accent" /> Deal Health
          </h3>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-xs text-teams-foreground-muted">
            {status === 'closed_won' ? 'Deal closed (Won)' :
             status === 'closed_lost' ? 'Deal closed (Lost)' :
             'Score pending — trigger scoring to compute.'}
          </div>
          {isPending && typeof onShowSampleDealHealth === 'function' && (
            <button
              onClick={(e) => { e.stopPropagation(); onShowSampleDealHealth(); }}
              className="text-[11px] font-medium text-teams-accent border border-teams-accent/30 bg-teams-accent/5 hover:bg-teams-accent/10 rounded px-2.5 py-1 transition-colors"
            >
              Show sample data
            </button>
          )}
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

  const gradeColor =
    score.grade === 'A' ? 'text-green-500' :
    score.grade === 'B' ? 'text-green-400' :
    score.grade === 'C' ? 'text-amber-400' :
    score.grade === 'D' ? 'text-orange-500' :
    'text-red-500';

  return (
    <Card
      className={isClickable ? 'cursor-pointer hover:bg-teams-hover transition-colors' : 'transition-colors'}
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
      <CardHeader className="p-2 pb-2">
        <h3 className="text-xs font-medium flex items-center">
          <HeartPulse className="w-4 h-4 mr-2 text-teams-accent" /> Deal Health
        </h3>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Left: stats + ICP — Right: ring with score/grade center */}
        <div className="flex items-center gap-4">

          {/* Left column */}
          <div className="flex-1 min-w-0 space-y-3">

            {/* Momentum / Engagement / Risk */}
            <div className="space-y-0.5">
              {[
                { label: 'Momentum',   value: score.stageVelocityScore },
                { label: 'Engagement', value: score.engagementQualityScore },
                { label: 'Risk',       value: score.riskScore },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className="text-[11px] text-muted-foreground">{label}</span>
                  <span className="text-[11px] font-semibold text-foreground tabular-nums">
                    {Math.round(value)}
                  </span>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div className="h-px bg-teams-divider" />

            {/* ICP label + delta */}
            <div className="space-y-1">
              {score.icpSegmentName ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold truncate max-w-full">
                  {score.icpSegmentName}
                </span>
              ) : (
                <span className="text-[10px] text-muted-foreground">No ICP segment</span>
              )}
              {deltaLabel && (
                <div
                  className={cn(
                    'text-[10px] font-semibold',
                    (score.scoreDelta ?? 0) >= 0 ? 'text-green-500' : 'text-red-500'
                  )}
                >
                  {deltaLabel}
                </div>
              )}
            </div>
          </div>

          {/* Right column: ring with score + grade in center */}
          <div className="flex-shrink-0 relative inline-flex items-center justify-center">
            <DealHealthRing segments={segments} />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
              <span className="text-xl font-bold text-foreground leading-none">
                {Math.round(score.compositeScore)}
              </span>
              <span className={cn('text-xs font-bold leading-none mt-0.5', gradeColor)}>
                {score.grade}
              </span>
            </div>
          </div>

        </div>

        <div className="text-[10px] text-teams-foreground-muted leading-tight">
          Hover rings for details.{isClickable ? ' Click to open.' : ''}
        </div>
      </CardContent>
    </Card>
  );
};

export default DealHealthCard;
