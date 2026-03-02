import { useState, useMemo } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SyncLoader } from "react-spinners";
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
  isLoading?: boolean;
}

export default function RoleConfigSidebar({
  roles,
  selectedRoleId,
  onSelectRole,
  isLoading = false,
}: RoleConfigSidebarProps) {
  const [search, setSearch] = useState("");

  const filteredRoles = useMemo(() => {
    const q = search.toLowerCase().trim();
    return q ? roles.filter((r) => r.name.toLowerCase().includes(q)) : roles;
  }, [roles, search]);

  const icRoles = filteredRoles.filter((r) => classifyRole(r.name) === "ic");
  const managerRoles = filteredRoles.filter((r) => classifyRole(r.name) === "manager");

  return (
    <div className="w-72 h-full bg-teams border-r border-teams-divider flex flex-col">
      {/* Header */}
      <div className="px-5 pt-5 pb-3">
        <h2 className="text-sm font-bold uppercase tracking-wider">Role Config</h2>
        <p className="text-[11px] text-muted-foreground mt-0.5">Filters & Handover Rules</p>
      </div>

      {/* Search */}
      <div className="px-3 mb-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search roles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-8 pl-8 pr-8 rounded-md bg-teams-input text-xs border-0 focus:outline-none focus:ring-1 focus:ring-teams-icon"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover hover:text-white transition-colors"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable role list */}
      <div className="flex-1 overflow-y-auto px-3 pb-4">
        {isLoading && roles.length === 0 ? (
          <div
            className="py-4 flex flex-col items-center justify-center"
            style={{ minHeight: '80px' }}
          >
            <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
              <SyncLoader color="#4F46E5" size={8} margin={2} />
              <span>Loading roles...</span>
            </div>
          </div>
        ) : (
          <>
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

            {/* No results */}
            {filteredRoles.length === 0 && roles.length > 0 && (
              <div className="py-6 text-center">
                <Search className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">No roles found</p>
              </div>
            )}
          </>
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
