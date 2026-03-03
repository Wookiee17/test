import { FileText } from "lucide-react";
import { DataScopeConfig } from "../role-config.data";

interface VisibleCrmPropertiesCardProps {
  dataScope: DataScopeConfig;
}

export default function VisibleCrmPropertiesCard({
  dataScope,
}: VisibleCrmPropertiesCardProps) {
  return (
    <div className="rounded-lg border border-teams-divider bg-teams-hover border-l-4 border-l-teams-icon p-5 mt-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-teams-hover flex items-center justify-center">
          <FileText className="w-4 h-4 text-teams-icon" />
        </div>
        <h3 className="text-sm font-semibold">Visible CRM Properties</h3>
      </div>

      {/* Properties */}
      <div className="flex gap-6">
        {dataScope.visibleProperties.map((prop) => (
          <span
            key={prop}
            className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
          >
            {prop}
          </span>
        ))}
      </div>
    </div>
  );
}
