import { HandoffCondition } from "../role-config.data";
import SummaryOverviewCard from "../cards/SummaryOverviewCard";

interface SummaryTabProps {
  roleName: string;
  selectedLeadStageIds: string[];
  selectedLifecycleStageIds: string[];
  activePipelines: number;
  dealStages: number;
  handoffConditions: HandoffCondition[];
}

export default function SummaryTab({
  roleName,
  selectedLeadStageIds,
  selectedLifecycleStageIds,
  activePipelines,
  dealStages,
  handoffConditions,
}: SummaryTabProps) {
  return (
    <SummaryOverviewCard
      roleName={roleName}
      selectedLeadStageIds={selectedLeadStageIds}
      selectedLifecycleStageIds={selectedLifecycleStageIds}
      activePipelines={activePipelines}
      dealStages={dealStages}
      handoffConditions={handoffConditions}
    />
  );
}
