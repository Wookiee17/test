import React, { useState, useEffect } from "react";
import { X, Loader2, Check } from "lucide-react";
import { FeatureWithPermission, PermissionModel } from "../../types";
import { cn } from "@/lib/utils";

const ASK_VIVI_FEATURE_NAME = "Ask Vivi";

interface AddRoleFormProps {
  onClose: () => void;
  onSubmit: (roleData: {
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
  features: FeatureWithPermission[];
  isLoading?: boolean;
}

export default function AddRoleForm({
  onClose,
  onSubmit,
  features,
  isLoading,
}: AddRoleFormProps) {
  // Set Ask Vivi permissions by default when features change
  React.useEffect(() => {
    if (features && features.length > 0) {
      const askViviFeature = features.find(feature => 
        feature.featureName.toLowerCase() === ASK_VIVI_FEATURE_NAME.toLowerCase());
      
      if (askViviFeature) {
        // Add all Ask Vivi permissions by default
        setFormData(prev => {
          const updatedFeaturePermissions = prev.roleFeatureModels.filter(
            fp => !features.some(f => 
              f.featureName.toLowerCase() === ASK_VIVI_FEATURE_NAME.toLowerCase() && 
              f.featureId === fp.featureId
            )
          );
          
          // Always add Ask Vivi with all permissions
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
    }
  }, [features]);
  const [formData, setFormData] = useState(() => {
    // Initialize with empty values
    const initialData = {
      name: "",
      description: "",
      showSequence: 0,
      isActive: true,
      roleFeatureModels: [] as {
        featureId: string;
        featureName: string;
        roleFeaturePermissionModels: {
          featureId: string;
          featureName: string;
          permissionId: string;
          permissionName: string;
        }[];
      }[],
    };
    
    return initialData;
  });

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

      const updatedFeaturePermissions = [...prev.roleFeatureModels];

      if (featureIndex === -1 && checked) {
        updatedFeaturePermissions.push({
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
        if (checked) {
          updatedFeaturePermissions[featureIndex].roleFeaturePermissionModels.push({
            featureId,
            featureName,
            permissionId,
            permissionName,
          });
        } else {
          updatedFeaturePermissions[featureIndex].roleFeaturePermissionModels =
            updatedFeaturePermissions[featureIndex].roleFeaturePermissionModels.filter(
              (p) => p.permissionId !== permissionId
            );
          if (
            updatedFeaturePermissions[featureIndex].roleFeaturePermissionModels.length === 0
          ) {
            updatedFeaturePermissions.splice(featureIndex, 1);
          }
        }
      }

      return {
        ...prev,
        roleFeatureModels: updatedFeaturePermissions,
      };
    });
  };

  // Handle selecting all permissions for a specific feature
  const handleSelectAllFeaturePermissions = (feature: FeatureWithPermission, checked: boolean) => {
    if (checked) {
      // Add all permissions for this feature
      setFormData((prev) => {
        const featureIndex = prev.roleFeatureModels.findIndex(
          (fp) => fp.featureId === feature.featureId
        );

        const updatedFeaturePermissions = [...prev.roleFeatureModels];

        if (featureIndex === -1) {
          // Feature not in the list yet, add it with all permissions
          updatedFeaturePermissions.push({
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
          const existingPermissions = updatedFeaturePermissions[featureIndex].roleFeaturePermissionModels;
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
          updatedFeaturePermissions[featureIndex].roleFeaturePermissionModels = [
            ...existingPermissions,
            ...permissionsToAdd
          ];
        }

        return {
          ...prev,
          roleFeatureModels: updatedFeaturePermissions,
        };
      });
    } else {
      // Remove all permissions for this feature
      setFormData((prev) => {
        const updatedFeaturePermissions = prev.roleFeatureModels.filter(
          (fp) => fp.featureId !== feature.featureId
        );

        return {
          ...prev,
          roleFeatureModels: updatedFeaturePermissions,
        };
      });
    }
  };

  // Handle selecting all permissions for all features
  const handleSelectAllPermissions = (checked: boolean) => {
    if (checked) {
      // Add all permissions for all features
      const allFeaturePermissions = features.map(feature => ({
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
  const isFeatureFullySelected = (feature: FeatureWithPermission) => {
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
    if (features.length === 0) return false;
    
    // Check if every feature is fully selected
    return features.every(feature => isFeatureFullySelected(feature));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    // Toast notification is handled in the Dashboard component after successful submission
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-background w-full max-w-3xl rounded-lg shadow-lg max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-teams-divider">
          <h2 className="text-lg font-semibold text-foreground">
            Add New Role
          </h2>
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

        <form
          onSubmit={handleSubmit}
          className="overflow-auto max-h-[calc(90vh-4rem)]"
        >
          <div className="p-4 space-y-6">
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
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      showSequence: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                  required
                  disabled={isLoading}
                />
              </div>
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
                {features.map((feature) => (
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
                      {[...feature.roleFeaturePermissionModels]
                        .sort((a, b) => a.permissionName.localeCompare(b.permissionName))
                        .map((permission) => {
                          const isAskViviFeature = feature.featureName.toLowerCase() === ASK_VIVI_FEATURE_NAME.toLowerCase();
                          const isChecked = formData.roleFeatureModels
                            .find((fp) => fp.featureId === feature.featureId)
                            ?.roleFeaturePermissionModels.some(
                              (p) => p.permissionId === permission.permissionId
                            ) || isAskViviFeature; // Always checked for Ask Vivi
                          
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
                        })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 p-4 border-t border-teams-divider">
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
                  Creating...
                </div>
              ) : (
                "Add Role"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
