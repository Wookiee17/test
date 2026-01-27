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
import { Role, FeatureWithPermission, RoleResponseModel } from "@/types";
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
  handleRoleClick: (role: RoleResponseModel) => void;
  handleEditClick: (role: RoleResponseModel) => void;
  selectedRole: RoleResponseModel | null;
  roles: RoleResponseModel[];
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
  isLoading?: boolean;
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
  isLoading = false,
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

  const handleDeleteClick = (role: RoleResponseModel) => {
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
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-xs font-semibold">Roles</h2>
        <div className="flex gap-2">
          {/* <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button> */}
          {/* <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <Filter className="w-5 h-5 text-muted-foreground" />
          </button> */}
          <button 
            onClick={() => setShowAddForm(true)}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <Plus className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Filter by name"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-full py-8">
            <Loader2 className="w-8 h-8 text-primary animate-spin mb-2" />
            <p className="text-xs text-muted-foreground">Loading roles...</p>
          </div>
        ) : filteredRoles && filteredRoles.length > 0 ? (
          filteredRoles.map((role) => (
            <div
              key={role.id}
              className={cn(
                "px-4 py-3 cursor-pointer teams-transition",
                selectedRole?.id === role.id
                  ? "bg-teams-hover"
                  : "hover:bg-teams-hover"
              )}
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0" onClick={() => handleRoleClick(role)}>
                  <div className="flex justify-between items-center">
                    <h3 className={cn("text-sm font-medium truncate")}>
                      {role.name}
                    </h3>
                  </div>
                  <p className={cn("text-xs text-muted-foreground truncate mt-1")}>
                    {role.description}
                  </p>
                </div>
                <div className="flex">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditClick(role);
                    }}
                    className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
                    disabled={loadingAction === "delete"}
                  >
                    <Pencil className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick(role);
                    }}
                    className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-red-500 teams-transition"
                    disabled={loadingAction === "delete"}
                  >
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-white" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-full py-8">
            <p className="text-xs text-muted-foreground">
              {searchValue ? `No roles found matching "${searchValue}"` : "No roles found. Add your first role using the + button above."}
            </p>
          </div>
        )}
      </div>

      {showAddForm && (
        <AddRoleForm
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddRole}
          features={features}
          isLoading={loadingAction === "create"}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-background w-full max-w-md rounded-lg shadow-lg overflow-hidden">
            <div className="p-4 border-b border-teams-divider">
              <h2 className="text-xs font-semibold text-foreground">Confirm Delete</h2>
            </div>
            <div className="p-4">
              <p className="text-xs text-foreground mb-4">
                Are you sure you want to delete the role <span className="font-semibold">{deleteConfirmation.roleName}</span>? This action cannot be undone.
              </p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setDeleteConfirmation(null)}
                  disabled={loadingAction === "delete"}
                  className="px-4 py-2 rounded-md text-sm text-foreground bg-teams-hover teams-transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmDelete}
                  disabled={loadingAction === "delete"}
                  className="px-4 py-2 rounded-md text-sm text-white bg-red-500 hover:bg-red-600 teams-transition flex items-center"
                >
                  {loadingAction === "delete" ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    "Delete"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
