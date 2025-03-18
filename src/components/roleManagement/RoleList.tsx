import { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { API_BASE_URL, cn } from "@/lib/utils";
import { Role, FeatureWithPermission } from "@/types";
import AddRoleForm from "./AddRoleForm";

type SecondaryItem = { id: string; name: string };
type SecondaryGroup = { name: string; items: SecondaryItem[] };

type SecondaryContentWithItems = {
  title: string;
  items: SecondaryItem[];
  addButton?: string;
};
type SecondaryContentWithGroups = { title: string; groups: SecondaryGroup[] };
type SecondaryContentEmpty = { title: string; items: never[] };
type SecondaryContent =
  | SecondaryContentWithItems
  | SecondaryContentWithGroups
  | SecondaryContentEmpty;

type SecondaryNavProps = {
  selectedMenu: string;
  handleRoleClick: (role: Role) => void;
  handleEditClick: (role: Role) => void;
  selectedRole: string;
  roles?: Role[];
  className?: string;
  onAddRole?: (roleData: {
    name: string;
    description: string;
    showSequence: number;
    isActive: boolean;
    roleFeatureModels: {
      featureId: string;
      featureName: string;
      roleFeaturePermissionModels: {
        featureId: string;
        featureName: string;
        permissionId: string;
        permissionName: string;
      }[];
    }[];
  }) => void;
  onDeleteRole?: (roleId: string) => void;
  selectedSecondaryItem: string | null;
  fetchFeaturesAndPermissions: () => Promise<void>;
  features: FeatureWithPermission[];
  loadingAction: string | null;
};

export default function RoleList({
  selectedSecondaryItem,
  selectedMenu,
  selectedRole,
  handleRoleClick,
  handleEditClick,
  roles,
  className,
  onAddRole,
  onDeleteRole,
  fetchFeaturesAndPermissions,
  features,
  loadingAction,
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    roleId: string;
    roleName: string;
  } | null>(null);

  const handleAddRole = (roleData: {
    name: string;
    description: string;
    showSequence: number;
    isActive: boolean;
    roleFeatureModels: {
      featureId: string;
      featureName: string;
      roleFeaturePermissionModels: {
        featureId: string;
        featureName: string;
        permissionId: string;
        permissionName: string;
      }[];
    }[];
  }) => {
    onAddRole?.(roleData);
    setShowAddForm(false);
  };

  const handleDeleteClick = (role: Role) => {
    setDeleteConfirmation({ roleId: role.id!, roleName: role.name });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmation && onDeleteRole) {
      onDeleteRole(deleteConfirmation.roleId);
      setDeleteConfirmation(null);
    }
  };

  const filteredRoles = roles?.filter(
    (role) =>
      role.name.toLowerCase().includes(searchValue.toLowerCase()) ||
      role.description.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 border-b border-teams-divider">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="text"
              placeholder="Search roles..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              aria-label="Search roles"
            />
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            disabled={loadingAction === "create"}
            className={cn(
              "w-9 h-9 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition",
              loadingAction === "create" && "opacity-50 cursor-not-allowed"
            )}
            aria-label="Add new role"
            aria-disabled={loadingAction === "create"}
          >
            {loadingAction === "create" ? (
              <Loader2
                className="w-4 h-4 text-muted-foreground animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Plus
                className="w-4 h-4 text-muted-foreground"
                aria-hidden="true"
              />
            )}
          </button>
        </div>
      </div>

      <div
        className="flex-1 overflow-y-auto"
        role="list"
        aria-label="Role list"
      >
        {filteredRoles?.map((role) => (
          <div
            key={role.id}
            className={cn(
              "px-4 py-3 cursor-pointer teams-transition",
              selectedRole === role.name
                ? "bg-teams-hover"
                : "hover:bg-teams-hover"
            )}
            role="listitem"
          >
            <div className="flex items-start gap-3">
              <div
                className="flex-1 min-w-0"
                onClick={() => handleRoleClick(role)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleRoleClick(role);
                  }
                }}
                aria-label={`View details for role ${role.name}`}
              >
                <div className="flex justify-between items-center">
                  <h3 className={cn("text-sm font-medium truncate")}>
                    {role.name}
                  </h3>
                </div>
                <p
                  className={cn("text-xs text-muted-foreground truncate mt-1")}
                >
                  {role.description}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditClick(role);
                  }}
                  disabled={loadingAction === "edit"}
                  className={cn(
                    "w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition",
                    loadingAction === "edit" && "opacity-50 cursor-not-allowed"
                  )}
                  aria-label={`Edit role ${role.name}`}
                  aria-disabled={loadingAction === "edit"}
                >
                  {loadingAction === "edit" && role.id === selectedRole ? (
                    <Loader2
                      className="w-4 h-4 text-muted-foreground animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Pencil
                      className="w-4 h-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                  )}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteClick(role);
                  }}
                  disabled={loadingAction === "delete"}
                  className={cn(
                    "w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition",
                    loadingAction === "delete" &&
                      "opacity-50 cursor-not-allowed"
                  )}
                  aria-label={`Delete role ${role.name}`}
                  aria-disabled={loadingAction === "delete"}
                >
                  {loadingAction === "delete" &&
                  deleteConfirmation?.roleId === role.id ? (
                    <Loader2
                      className="w-4 h-4 text-red-500 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Trash2
                      className="w-4 h-4 text-red-500"
                      aria-hidden="true"
                    />
                  )}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showAddForm && (
        <AddRoleForm
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddRole}
          features={features}
          isLoading={loadingAction === "create"}
        />
      )}

      {deleteConfirmation && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          role="dialog"
          aria-labelledby="delete-dialog-title"
          aria-describedby="delete-dialog-description"
        >
          <div className="bg-background p-6 rounded-lg shadow-lg max-w-md w-full">
            <h3 id="delete-dialog-title" className="text-lg font-semibold mb-4">
              Delete Role
            </h3>
            <p id="delete-dialog-description" className="text-sm mb-6">
              Are you sure you want to delete the role "
              {deleteConfirmation.roleName}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteConfirmation(null)}
                disabled={loadingAction === "delete"}
                className={cn(
                  "px-4 py-2 rounded-md text-sm text-foreground bg-teams-hover teams-transition",
                  loadingAction === "delete" && "opacity-50 cursor-not-allowed"
                )}
                aria-label="Cancel role deletion"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={loadingAction === "delete"}
                className={cn(
                  "px-4 py-2 rounded-md text-sm bg-red-500 text-white teams-transition hover:bg-red-600",
                  loadingAction === "delete" && "opacity-50 cursor-not-allowed"
                )}
                aria-label="Confirm role deletion"
              >
                {loadingAction === "delete" ? (
                  <div className="flex items-center gap-2">
                    <Loader2
                      className="w-4 h-4 animate-spin"
                      aria-hidden="true"
                    />
                    Deleting...
                  </div>
                ) : (
                  "Delete"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
