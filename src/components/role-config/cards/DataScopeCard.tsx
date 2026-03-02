import { LayoutGrid, Eye } from "lucide-react";
import { DataScopeConfig } from "../role-config.data";

interface DataScopeCardProps {
  roleName: string;
  dataScope: DataScopeConfig;
}

export default function DataScopeCard({ roleName, dataScope }: DataScopeCardProps) {
  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover border-l-4 border-l-teams-icon p-5">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-teams-hover flex items-center justify-center">
          <LayoutGrid className="w-4 h-4 text-teams-icon" />
        </div>
        <h3 className="text-sm font-semibold">
          Data Scope: {dataScope.defaultViews[0]?.name ?? "My Data"}
        </h3>
      </div>

      {/* Query Filter */}
      <div className="mb-5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Query Filter
        </p>
        <div className="bg-emerald-900/20 border border-emerald-500/20 rounded-lg p-3">
          <code className="text-sm font-mono text-emerald-400">
            {dataScope.queryFilter}
          </code>
        </div>
      </div>

      {/* Default Views */}
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Default Views
        </p>
        <div className="space-y-2">
          {dataScope.defaultViews.map((view) => (
            <div
              key={view.id}
              className="flex items-center gap-3 p-3 rounded-lg bg-teams/50"
            >
              <Eye className="w-4 h-4 text-muted-foreground shrink-0" />
              <span className="text-sm font-medium">{view.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
