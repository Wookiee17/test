import { Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ApiRoleFilter, OwnershipScope } from "../role-config.data";

const SCOPE_LABELS: Record<string, string> = {
  MyLeads: "My Leads",
  MyTeamLeads: "Team Leads",
  MyTeamBookings: "Team Bookings",
};

function scopeLabel(scope: OwnershipScope | null): string {
  if (!scope) return "All";
  return SCOPE_LABELS[scope] ?? scope;
}

interface FilterSummaryCardProps {
  filter: ApiRoleFilter;
  onEdit: (filterId: string) => void;
  onDelete: (filterId: string) => void;
}

export default function FilterSummaryCard({ filter, onEdit, onDelete }: FilterSummaryCardProps) {
  const leadLabels = filter.leadStages?.map((s) => s.label) ?? [];
  const lifecycleLabels = filter.lifecycleStages?.map((s) => s.label) ?? [];
  const dealGroups = filter.dealStages ?? [];

  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover p-4 group">
      {/* Header row: name + actions */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm font-semibold flex-1 truncate">{filter.name}</span>
        {filter.isDefault && (
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-teams-divider text-muted-foreground">
            Default
          </span>
        )}
        <button
          onClick={() => onEdit(filter.id)}
          className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-teams-icon hover:bg-teams transition-colors"
          title="Edit filter"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        {!filter.isDefault && (
          <button
            onClick={() => onDelete(filter.id)}
            className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
            title="Delete filter"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Data rows */}
      <div className="space-y-2 text-xs">
        {/* Ownership Scope */}
        <div className="flex items-start gap-2">
          <span className="text-muted-foreground w-24 shrink-0">Ownership:</span>
          <span className={cn(
            "px-2 py-0.5 rounded-full border text-[11px]",
            filter.ownershipScope
              ? "border-teams-icon/30 text-teams-icon bg-teams-icon/10"
              : "border-teams-divider text-muted-foreground"
          )}>
            {scopeLabel(filter.ownershipScope)}
          </span>
        </div>

        {/* Lead Stages */}
        <div className="flex items-start gap-2">
          <span className="text-muted-foreground w-24 shrink-0">Lead Stages:</span>
          <span className="text-foreground">
            {leadLabels.length > 0
              ? `${leadLabels.join(", ")} (${leadLabels.length})`
              : <span className="text-muted-foreground italic">None selected</span>
            }
          </span>
        </div>

        {/* Lifecycle Stages */}
        <div className="flex items-start gap-2">
          <span className="text-muted-foreground w-24 shrink-0">Lifecycle:</span>
          <span className="text-foreground">
            {lifecycleLabels.length > 0
              ? `${lifecycleLabels.join(", ")} (${lifecycleLabels.length})`
              : <span className="text-muted-foreground italic">None selected</span>
            }
          </span>
        </div>

        {/* Deal Stages */}
        {dealGroups.length > 0 && (
          <div className="flex items-start gap-2">
            <span className="text-muted-foreground w-24 shrink-0">Deal Stages:</span>
            <span className="text-foreground">
              {dealGroups.map((g) =>
                `${g.pipelineLabel} (${g.stages?.length ?? 0})`
              ).join(", ")}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
