import { cn } from "@/lib/utils";
import { classifyRole, ROLE_TYPE_COLORS } from "./role-config.data";

type RoleItem = {
  id: string;
  name: string;
  configCount: number;
};

interface RoleConfigSidebarProps {
  roles: RoleItem[];
  selectedRoleId: string;
  onSelectRole: (id: string) => void;
}

export default function RoleConfigSidebar({
  roles,
  selectedRoleId,
  onSelectRole,
}: RoleConfigSidebarProps) {
  const icRoles = roles.filter((r) => classifyRole(r.name) === "ic");
  const managerRoles = roles.filter((r) => classifyRole(r.name) === "manager");

  return (
    <div className="w-72 h-full bg-teams border-r border-teams-divider flex flex-col">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <h2 className="text-sm font-bold uppercase tracking-wider">Role Config</h2>
        <p className="text-[11px] text-muted-foreground mt-0.5">Filters & Handoff Rules</p>
      </div>

      {/* Scrollable role list */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {/* Individual Contributors */}
        {icRoles.length > 0 && (
          <RoleSection
            title="Individual Contributors"
            roles={icRoles}
            selectedRoleId={selectedRoleId}
            onSelectRole={onSelectRole}
          />
        )}

        {/* Managers */}
        {managerRoles.length > 0 && (
          <RoleSection
            title="Managers"
            roles={managerRoles}
            selectedRoleId={selectedRoleId}
            onSelectRole={onSelectRole}
          />
        )}
      </div>
    </div>
  );
}

function RoleSection({
  title,
  roles,
  selectedRoleId,
  onSelectRole,
}: {
  title: string;
  roles: RoleItem[];
  selectedRoleId: string;
  onSelectRole: (id: string) => void;
}) {
  return (
    <div className="mb-4">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-2 mb-2">
        {title}
      </p>
      <div className="flex flex-col gap-0.5">
        {roles.map((role) => {
          const isSelected = selectedRoleId === role.id;
          const roleType = classifyRole(role.name);
          const dotColor = ROLE_TYPE_COLORS[roleType];

          return (
            <button
              key={role.id}
              onClick={() => onSelectRole(role.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left teams-transition relative",
                isSelected
                  ? "bg-teams-hover"
                  : "hover:bg-teams-hover"
              )}
            >
              {isSelected && (
                <div className="absolute left-0 top-1.5 bottom-1.5 w-1 bg-teams-icon-hover rounded-r-sm" />
              )}
              <span className={cn("w-2 h-2 rounded-full shrink-0", dotColor)} />
              <span className="text-sm font-medium truncate flex-1">{role.name}</span>
              {role.configCount > 0 && (
                <span className="text-[11px] font-medium text-muted-foreground bg-teams-hover rounded-full px-2 py-0.5 shrink-0">
                  {role.configCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
