import { LayoutGrid, Lock } from "lucide-react";
import { classifyRole } from "../role-config.data";

interface DealPipelinesSectionProps {
  roleName: string;
}

export default function DealPipelinesSection({ roleName }: DealPipelinesSectionProps) {
  const roleType = classifyRole(roleName);
  const isIC = roleType === "ic" && roleName !== "Account Executive";

  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover p-4 mt-4">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <LayoutGrid className="w-4 h-4 text-muted-foreground" />
        <h3 className="text-sm font-semibold">Deal Pipelines</h3>
      </div>

      {/* Content */}
      {isIC ? (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-teams/50">
          <Lock className="w-5 h-5 text-muted-foreground shrink-0" />
          <div>
            <p className="text-sm font-medium">No pipeline access</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              This role does not interact with deal pipelines. Pipelines are visible after handoff to AE.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-teams/50">
          <LayoutGrid className="w-5 h-5 text-muted-foreground shrink-0" />
          <div>
            <p className="text-sm font-medium">Pipeline access enabled</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              This role has access to deal pipelines and can manage deal stages.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
