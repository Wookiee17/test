import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
// import { Switch } from '@/components/ui/switch';
import { HeartPulse, Loader2, RefreshCw } from 'lucide-react';
import { cn, API_BASE_URL, API_ENDPOINTS } from '@/lib/utils';
import DealHealthRing from './DealHealthRing';
import { useDealScore } from './hooks/useDealScore';
import type { DealHealthRingSegment } from '@/types/dealHealth';

// ── Sample data shown on the card when no live score exists ───────────────────

const SAMPLE_SEGMENTS: [DealHealthRingSegment, DealHealthRingSegment, DealHealthRingSegment] = [
  {
    id: 'outer',
    label: 'Momentum',
    value: 82,
    tooltip: { title: 'Momentum (Sample)', lines: ['Stage + close-date proximity: 82%'] },
  },
  {
    id: 'middle',
    label: 'Engagement',
    value: 71,
    tooltip: { title: 'Engagement (Sample)', lines: ['Emails, meetings, calls: 71%'] },
  },
  {
    id: 'inner',
    label: 'Risk',
    value: 65,
    tooltip: { title: 'Risk (Sample)', lines: ['Medium risk', 'Score: 65%'] },
  },
];

const SAMPLE_STATS = [
  { label: 'Momentum',   value: 82 },
  { label: 'Engagement', value: 71 },
  { label: 'Risk',       value: 65 },
];

// ── Component ─────────────────────────────────────────────────────────────────

interface DealHealthCardProps {
  dealId?: string | null;
  onDealHealthClick?: () => void;
  onShowSampleDealHealth?: () => void;
}

const DealHealthCard: React.FC<DealHealthCardProps> = ({ dealId, onDealHealthClick, onShowSampleDealHealth }) => {
  const { score, status, isLoading } = useDealScore(dealId);
  // const [sampleOn, setSampleOn] = useState(true);
  const sampleOn = true;
  const isClickable = typeof onDealHealthClick === 'function';

  const [refreshing, setRefreshing] = useState(false);
  const [refreshQueued, setRefreshQueued] = useState(false);

  const handleRefresh = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!dealId) return;
    setRefreshing(true);
    setRefreshQueued(false);
    const token = localStorage.getItem('authToken') || '';
    fetch(`${API_BASE_URL}/api/di/deals/${dealId}/${API_ENDPOINTS.DI_NARRATIVE_REFRESH}/refresh-summary`, {
      method: 'POST',
      headers: { authToken: token },
    })
      .finally(() => { setRefreshing(false); setRefreshQueued(true); });
  }, [dealId]);

  if (isLoading) {
    return (
      <Card className="transition-colors relative overflow-hidden">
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

  // ── No live score: show sample ring with toggle switch ────────────────────
  if (!score) {
    const isPending = status !== 'closed_won' && status !== 'closed_lost';
    const canShowSample = isPending && typeof onShowSampleDealHealth === 'function';

    return (
      <Card
        className={cn(
          'transition-colors relative overflow-hidden',
          canShowSample && sampleOn ? 'cursor-pointer hover:bg-teams-hover' : ''
        )}
        onClick={canShowSample && sampleOn ? (e) => { e.stopPropagation(); onShowSampleDealHealth!(); } : undefined}
        role={canShowSample && sampleOn ? 'button' : undefined}
        tabIndex={canShowSample && sampleOn ? 0 : undefined}
        onKeyDown={canShowSample && sampleOn ? (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onShowSampleDealHealth!(); }
        } : undefined}
      >
        <CardHeader className="p-2 pb-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-medium flex items-center">
              <HeartPulse className="w-4 h-4 mr-2 text-teams-accent" /> Deal Health
            </h3>
            {/* {canShowSample && (
              <div
                className="flex items-center gap-1.5 shrink-0"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="text-[10px] text-teams-foreground-muted">Sample</span>
                <Switch
                  checked={sampleOn}
                  onCheckedChange={setSampleOn}
                  className="h-4 w-7 [&>span]:h-3 [&>span]:w-3 [&>span]:data-[state=checked]:translate-x-3.5"
                  aria-label="Toggle sample data"
                />
              </div>
            )} */}
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {canShowSample && sampleOn ? (
            <>
              {/* Sample ring layout — mirrors live layout */}
              <div className="flex items-center gap-4">
                {/* Left: stats */}
                <div className="flex-1 min-w-0 space-y-3">
                  <div className="space-y-0.5">
                    {SAMPLE_STATS.map(({ label, value }) => (
                      <div key={label} className="flex items-center gap-1.5">
                        <span className="text-[11px] text-muted-foreground">{label}</span>
                        <span className="text-[11px] font-semibold text-foreground tabular-nums">
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="h-px bg-teams-divider" />
                  <div className="space-y-1">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold truncate max-w-full" style={{ backgroundColor: '#44479115', color: '#444791' }}>
                      Enterprise SaaS
                    </span>
                    <div className="text-[10px] font-semibold text-green-500">+3.5</div>
                  </div>
                </div>

                {/* Right: ring */}
                <div className="flex-shrink-0 relative inline-flex items-center justify-center">
                  <DealHealthRing segments={SAMPLE_SEGMENTS} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
                    <span className="text-xl font-bold text-foreground leading-none">74</span>
                    <span className="text-xs font-bold leading-none mt-0.5 text-green-400">B</span>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-teams-foreground-muted leading-tight">
                Sample data. Click to view full detail.
              </div>
            </>
          ) : (
            <div className="text-xs text-teams-foreground-muted">
              {status === 'closed_won' ? 'Deal closed (Won)' :
               status === 'closed_lost' ? 'Deal closed (Lost)' :
               'Score pending — trigger scoring to compute.'}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  // ── Live score ─────────────────────────────────────────────────────────────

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
      className={isClickable ? 'cursor-pointer hover:bg-teams-hover transition-colors relative overflow-hidden' : 'transition-colors relative overflow-hidden'}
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
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-medium flex items-center">
            <HeartPulse className="w-4 h-4 mr-2 text-teams-accent" /> Deal Health
          </h3>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
            title="Refresh deal health"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        {refreshQueued && (
          <p className="text-xs text-muted-foreground">Updated summary generation is in progress.</p>
        )}
        <div className="flex items-center gap-4">
          <div className="flex-1 min-w-0 space-y-3">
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
            <div className="h-px bg-teams-divider" />
            <div className="space-y-1">
              {score.icpSegmentName ? (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#444791] text-white text-[10px] font-semibold truncate max-w-full">
                  {score.icpSegmentName}
                </span>
              ) : (
                <span className="text-[10px] text-muted-foreground">No ICP segment</span>
              )}
              {deltaLabel && (
                <div className={cn('text-[10px] font-semibold', (score.scoreDelta ?? 0) >= 0 ? 'text-green-500' : 'text-red-500')}>
                  {deltaLabel}
                </div>
              )}
            </div>
          </div>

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
