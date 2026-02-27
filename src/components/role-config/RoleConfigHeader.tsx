import { X, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  classifyRole,
  ROLE_TYPE_LABELS,
  ROLE_TYPE_BADGE_STYLES,
} from "./role-config.data";

interface RoleConfigHeaderProps {
  roleName: string;
  isDirty: boolean;
  onSave: () => void;
  onReset: () => void;
}

export default function RoleConfigHeader({
  roleName,
  isDirty,
  onSave,
  onReset,
}: RoleConfigHeaderProps) {
  const roleType = classifyRole(roleName);
  const typeLabel = ROLE_TYPE_LABELS[roleType];
  const badgeStyle = ROLE_TYPE_BADGE_STYLES[roleType];

  if (!roleName) {
    return (
      <div className="h-14 border-b border-teams-divider px-6 flex items-center bg-teams">
        <h2 className="text-[15px] font-semibold text-muted-foreground">
          Select a role to configure
        </h2>
      </div>
    );
  }

  return (
    <div className="h-14 border-b border-teams-divider px-6 flex items-center justify-between bg-teams">
      {/* Left side */}
      <div className="flex items-center gap-3 min-w-0">
        <h2 className="text-[15px] font-semibold truncate">
          {roleName} Configuration
        </h2>
        <span
          className={cn(
            "text-[11px] px-2.5 py-0.5 rounded-full font-medium border shrink-0",
            badgeStyle
          )}
        >
          {typeLabel}
        </span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 shrink-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={onReset}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="w-4 h-4 mr-1.5" />
          Reset
        </Button>
        <Button
          size="sm"
          onClick={onSave}
          className="bg-teams-icon hover:bg-teams-icon-hover text-white"
        >
          <Save className="w-4 h-4 mr-1.5" />
          Save Configuration
        </Button>
      </div>
    </div>
  );
}
