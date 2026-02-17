import React, { useMemo } from 'react';
import { getDealHealthForDeal } from '@/utils/dealHealthMock';
import type { DealHealthModel } from '@/types/dealHealth';
import GuidedActionsCard from './cards/GuidedActionsCard';
import DealScoreCard from './cards/DealScoreCard';
import DealInsightsCard from './cards/DealInsightsCard';
import DealScoreFactorsCard from './cards/DealScoreFactorsCard';

interface DealHealthTabProps {
  dealId: string;
}

const DealHealthTab: React.FC<DealHealthTabProps> = ({ dealId }) => {
  const dealHealth: DealHealthModel = useMemo(() => getDealHealthForDeal(dealId), [dealId]);

  const hasAnyContent =
    dealHealth.tab.guidedActions.length > 0 ||
    dealHealth.tab.dealInsights.length > 0 ||
    dealHealth.tab.dealScoreFactors.dimensions.length > 0;

  return (
    <div className="p-4 space-y-4">
      <div>
        <div className="text-xs font-semibold text-teams-foreground">Deal Health</div>
        <div className="text-xs text-teams-foreground-muted">Deal ID: {dealId}</div>
      </div>

      {!hasAnyContent && (
        <div className="rounded-md border border-teams-divider p-4 bg-teams-bg-secondary/40">
          <div className="text-xs font-medium text-teams-foreground">No deal health data</div>
          <div className="text-xs text-teams-foreground-muted mt-1">
            No mock data is available for this deal. Showing default empty state.
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GuidedActionsCard data={dealHealth.tab.guidedActions} />
        <DealScoreCard data={dealHealth.tab.dealScore} />
        <DealInsightsCard data={dealHealth.tab.dealInsights} />
        <DealScoreFactorsCard data={dealHealth.tab.dealScoreFactors} />
      </div>
    </div>
  );
};

export default DealHealthTab;

