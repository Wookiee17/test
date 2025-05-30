import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { RoleResponseModel, RoleFeatureModel } from "@/types";
import { cn } from "@/lib/utils";

const ASK_VIVI_FEATURE_NAME = "Ask Vivi";

interface EditRoleFormProps {
  role: RoleResponseModel;
  roleFeatureModels: RoleFeatureModel[];
  fetchFeaturesAndPermissions: RoleFeatureModel[];
  onSubmit: (roleData: RoleResponseModel) => void;
  onClose: () => void;
  isLoading?: boolean;
}

export default function EditRoleForm({
  role,
  roleFeatureModels,
  fetchFeaturesAndPermissions,
  onSubmit,
  onClose,
  isLoading,
}: EditRoleFormProps) {
  console.log("Fetched Features and Permissions:", fetchFeaturesAndPermissions);
  console.log("Selected Role:", roleFeatureModels);

  const [formData, setFormData] = useState<RoleResponseModel>({
    ...role,
    roleFeatureModels: roleFeatureModels.map((feature) => ({
      featureId: feature.featureId,
      featureName: feature.featureName,
      roleFeaturePermissionModels: feature.roleFeaturePermissionModels.map((permission) => ({
        featureId: permission.featureId,
        featureName: permission.featureName,
        permissionId: permission.permissionId,
        permissionName: permission.permissionName,
      })),
    })),
  });

  // Ensure Ask Vivi permissions are always selected
  useEffect(() => {
    const askViviFeature = fetchFeaturesAndPermissions.find(
      feature => feature.featureName.toLowerCase() === ASK_VIVI_FEATURE_NAME.toLowerCase()
    );
    
    if (askViviFeature) {
      setFormData(prev => {
        // Filter out any existing Ask Vivi permissions to avoid duplicates
        const updatedFeaturePermissions = prev.roleFeatureModels.filter(
          fp => !fetchFeaturesAndPermissions.some(
            f => f.featureName.toLowerCase() === ASK_VIVI_FEATURE_NAME.toLowerCase() && 
                 f.featureId === fp.featureId
          )
        );
        
        // Add Ask Vivi with all permissions
        updatedFeaturePermissions.push({
          featureId: askViviFeature.featureId,
          featureName: askViviFeature.featureName,
          roleFeaturePermissionModels: askViviFeature.roleFeaturePermissionModels.map(permission => ({
            featureId: permission.featureId,
            featureName: permission.featureName,
            permissionId: permission.permissionId,
            permissionName: permission.permissionName,
          })),
        });
        
        return {
          ...prev,
          roleFeatureModels: updatedFeaturePermissions,
        };
      });
    }
  }, [fetchFeaturesAndPermissions]);
  const handlePermissionChange = (
    featureId: string,
    featureName: string,
    permissionId: string,
    permissionName: string,
    checked: boolean
  ) => {
    setFormData((prev) => {
      const featureIndex = prev.roleFeatureModels.findIndex(
        (fp) => fp.featureId === featureId
      );

      const updatedRoleFeatureModels = [...prev.roleFeatureModels];

      if (featureIndex === -1 && checked) {
        // Adding a new feature with its first permission
        updatedRoleFeatureModels.push({
          featureId,
          featureName,
          roleFeaturePermissionModels: [
            {
              featureId,
              featureName,
              permissionId,
              permissionName,
            },
          ],
        });
      } else if (featureIndex !== -1) {
        const permissions =
          updatedRoleFeatureModels[featureIndex].roleFeaturePermissionModels;

        if (checked) {
          // Add permission if not already present
          if (!permissions.some((p) => p.permissionId === permissionId)) {
            updatedRoleFeatureModels[
              featureIndex
            ].roleFeaturePermissionModels.push({
              featureId,
              featureName,
              permissionId,
              permissionName,
            });
          }
        } else {
          // Remove permission
          updatedRoleFeatureModels[featureIndex].roleFeaturePermissionModels =
            permissions.filter((p) => p.permissionId !== permissionId);

          // Remove feature if no permissions left
          if (
            updatedRoleFeatureModels[featureIndex].roleFeaturePermissionModels
              .length === 0
          ) {
            updatedRoleFeatureModels.splice(featureIndex, 1);
          }
        }
      }

      return {
        ...prev,
        roleFeatureModels: updatedRoleFeatureModels,
      };
    });
  };

  // Handle selecting all permissions for a specific feature
  const handleSelectAllFeaturePermissions = (feature: RoleFeatureModel, checked: boolean) => {
    if (checked) {
      // Add all permissions for this feature
      setFormData((prev) => {
        const featureIndex = prev.roleFeatureModels.findIndex(
          (fp) => fp.featureId === feature.featureId
        );

        const updatedRoleFeatureModels = [...prev.roleFeatureModels];

        if (featureIndex === -1) {
          // Feature not in the list yet, add it with all permissions
          updatedRoleFeatureModels.push({
            featureId: feature.featureId,
            featureName: feature.featureName,
            roleFeaturePermissionModels: feature.roleFeaturePermissionModels.map(permission => ({
              featureId: permission.featureId,
              featureName: permission.featureName,
              permissionId: permission.permissionId,
              permissionName: permission.permissionName,
            })),
          });
        } else {
          // Feature exists, add any missing permissions
          const existingPermissions = updatedRoleFeatureModels[featureIndex].roleFeaturePermissionModels;
          const existingPermissionIds = existingPermissions.map(p => p.permissionId);
          
          // Find permissions that aren't already added
          const permissionsToAdd = feature.roleFeaturePermissionModels
            .filter(p => !existingPermissionIds.includes(p.permissionId))
            .map(permission => ({
              featureId: permission.featureId,
              featureName: permission.featureName,
              permissionId: permission.permissionId,
              permissionName: permission.permissionName,
            }));

          // Add the missing permissions
          updatedRoleFeatureModels[featureIndex].roleFeaturePermissionModels = [
            ...existingPermissions,
            ...permissionsToAdd
          ];
        }

        return {
          ...prev,
          roleFeatureModels: updatedRoleFeatureModels,
        };
      });
    } else {
      // Remove all permissions for this feature
      setFormData((prev) => {
        const updatedRoleFeatureModels = prev.roleFeatureModels.filter(
          (fp) => fp.featureId !== feature.featureId
        );

        return {
          ...prev,
          roleFeatureModels: updatedRoleFeatureModels,
        };
      });
    }
  };

  // Handle selecting all permissions for all features
  const handleSelectAllPermissions = (checked: boolean) => {
    if (checked) {
      // Add all permissions for all features
      const allFeaturePermissions = fetchFeaturesAndPermissions.map(feature => ({
        featureId: feature.featureId,
        featureName: feature.featureName,
        roleFeaturePermissionModels: feature.roleFeaturePermissionModels.map(permission => ({
          featureId: permission.featureId,
          featureName: permission.featureName,
          permissionId: permission.permissionId,
          permissionName: permission.permissionName,
        })),
      }));

      setFormData(prev => ({
        ...prev,
        roleFeatureModels: allFeaturePermissions,
      }));
    } else {
      // Remove all permissions
      setFormData(prev => ({
        ...prev,
        roleFeatureModels: [],
      }));
    }
  };

  // Check if all permissions are selected for a feature
  const isFeatureFullySelected = (feature: RoleFeatureModel) => {
    const featureInForm = formData.roleFeatureModels.find(
      (fp) => fp.featureId === feature.featureId
    );
    
    if (!featureInForm) return false;
    
    // Check if all permissions for this feature are selected
    return feature.roleFeaturePermissionModels.every(permission => 
      featureInForm.roleFeaturePermissionModels.some(
        p => p.permissionId === permission.permissionId
      )
    );
  };

  // Check if all permissions across all features are selected
  const areAllPermissionsSelected = () => {
    // If no features are available, return false
    if (fetchFeaturesAndPermissions.length === 0) return false;
    
    // Check if every feature is fully selected
    return fetchFeaturesAndPermissions.every(feature => isFeatureFullySelected(feature));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    // Toast notification is handled in the Dashboard component after successful submission
  };

  return (
    <div className="flex-1 p-6 bg-background">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-foreground">Edit Role</h1>
          <button
            onClick={onClose}
            disabled={isLoading}
            className={cn(
              "w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition",
              isLoading && "opacity-50 cursor-not-allowed"
            )}
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card rounded-lg p-6 shadow-sm border border-border max-h-[calc(100vh-200px)] overflow-y-auto">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-foreground">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                  required
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-foreground">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full h-24 px-3 py-2 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  required
                  disabled={isLoading}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-foreground">
                  Show Sequence
                </label>
                <input
                  type="number"
                  value={formData.showSequence}
                  onChange={(e) => {
                    const value = e.target.value;
                    // If the input is empty, set to 0 but don't display it (allows user to clear and type)
                    const newValue = value === '' ? 0 : parseInt(value);
                    setFormData((prev) => ({
                      ...prev,
                      showSequence: newValue,
                    }));
                  }}
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                  required
                  disabled={isLoading}
                  // Allow empty string for better UX
                  min="0"
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-md font-semibold text-foreground">
                    Features and Permissions
                  </h3>
                  <label className="flex items-center space-x-2 bg-teams-hover px-3 py-1 rounded-md cursor-pointer">
                    <input
                      type="checkbox"
                      checked={areAllPermissionsSelected()}
                      onChange={(e) => handleSelectAllPermissions(e.target.checked)}
                      className="rounded border-input"
                      disabled={isLoading}
                    />
                    <span className="text-sm font-medium text-foreground">Select All Permissions</span>
                  </label>
                </div>
                <div className="space-y-6">
                  {fetchFeaturesAndPermissions.map((feature) => (
                    <div
                      key={feature.featureId}
                      className="bg-teams-input p-4 rounded-md"
                    >
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-medium text-foreground">
                          {feature.featureName}
                        </h4>
                        <label className="flex items-center space-x-2 bg-teams-hover px-2 py-1 rounded-md cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isFeatureFullySelected(feature)}
                            onChange={(e) => handleSelectAllFeaturePermissions(feature, e.target.checked)}
                            className="rounded border-input"
                            disabled={isLoading}
                          />
                          <span className="text-xs text-foreground">Select All</span>
                        </label>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {feature.roleFeaturePermissionModels.map(
                          (permission) => {
                            const isAskViviFeature = feature.featureName.toLowerCase() === ASK_VIVI_FEATURE_NAME.toLowerCase();
                            // Find if this permission is checked in the role's feature permissions
                            const isChecked = formData.roleFeatureModels
                              .find(
                                (model) =>
                                  model.featureId === feature.featureId
                              )
                              ?.roleFeaturePermissionModels.some(
                                (p) =>
                                  p.permissionId === permission.permissionId
                              ) || isAskViviFeature; // Always true for Ask Vivi

                            return (
                              <label
                                key={permission.permissionId}
                                className={`flex items-center space-x-2 ${isAskViviFeature ? 'opacity-75' : ''}`}
                              >
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    if (!isAskViviFeature) {
                                      handlePermissionChange(
                                        feature.featureId,
                                        feature.featureName,
                                        permission.permissionId,
                                        permission.permissionName,
                                        e.target.checked
                                      );
                                    }
                                  }}
                                  className="rounded border-input"
                                  disabled={isLoading || isAskViviFeature}
                                />
                                <span className="text-sm text-foreground">
                                  {permission.permissionName}
                                  {isAskViviFeature && ' (Required)'}
                                </span>
                              </label>
                            );
                          }
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className={cn(
                "px-4 py-2 rounded-md text-sm text-foreground bg-teams-hover teams-transition",
                isLoading && "opacity-50 cursor-not-allowed"
              )}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                "px-4 py-2 rounded-md text-sm bg-teams-icon-hover text-white teams-transition",
                isLoading && "opacity-50 cursor-not-allowed"
              )}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </div>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
