import React, { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { FeatureWithPermission, PermissionModel } from '../../types';
import { cn } from '@/lib/utils';

interface AddRoleFormProps {
  onClose: () => void;
  onSubmit: (roleData: { 
    name: string; 
    description: string; 
    showSequence: number;
    featurePermissions: {
      featureId: string;
      permissions: string[];
    }[];
  }) => void;
  features: FeatureWithPermission[];
  isLoading?: boolean;
}

export default function AddRoleForm({ onClose, onSubmit, features, isLoading }: AddRoleFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    showSequence: 0,
    featurePermissions: [] as {
      featureId: string;
      permissions: string[];
    }[]
  });

  const handlePermissionChange = (featureId: string, permissionId: string, checked: boolean) => {
    setFormData(prev => {
      const featureIndex = prev.featurePermissions.findIndex(fp => fp.featureId === featureId);
      
      if (featureIndex === -1 && checked) {
        return {
          ...prev,
          featurePermissions: [
            ...prev.featurePermissions,
            { featureId, permissions: [permissionId] }
          ]
        };
      }

      const updatedFeaturePermissions = [...prev.featurePermissions];
      
      if (checked) {
        if (featureIndex === -1) {
          updatedFeaturePermissions.push({ featureId, permissions: [permissionId] });
        } else {
          updatedFeaturePermissions[featureIndex] = {
            ...updatedFeaturePermissions[featureIndex],
            permissions: [...updatedFeaturePermissions[featureIndex].permissions, permissionId]
          };
        }
      } else {
        if (featureIndex !== -1) {
          updatedFeaturePermissions[featureIndex] = {
            ...updatedFeaturePermissions[featureIndex],
            permissions: updatedFeaturePermissions[featureIndex].permissions.filter(p => p !== permissionId)
          };
          
          if (updatedFeaturePermissions[featureIndex].permissions.length === 0) {
            updatedFeaturePermissions.splice(featureIndex, 1);
          }
        }
      }

      return {
        ...prev,
        featurePermissions: updatedFeaturePermissions
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-background w-full max-w-3xl rounded-lg shadow-lg max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-teams-divider">
          <h2 className="text-lg font-semibold text-foreground">Add New Role</h2>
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
        
        <form onSubmit={handleSubmit} className="overflow-auto max-h-[calc(90vh-4rem)]">
          <div className="p-4 space-y-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-foreground">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                  required
                  disabled={isLoading}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-foreground">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full h-24 px-3 py-2 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                  required
                  disabled={isLoading}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-foreground">Show Sequence</label>
                <input
                  type="number"
                  value={formData.showSequence}
                  onChange={(e) => setFormData(prev => ({ ...prev, showSequence: parseInt(e.target.value) || 0 }))}
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-md font-semibold text-foreground">Features and Permissions</h3>
              <div className="space-y-6">
                {features.map((feature) => (
                  <div key={feature.featureId} className="bg-teams-input p-4 rounded-md">
                    <h4 className="text-sm font-medium text-foreground mb-2">{feature.featureName}</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {feature.roleFeaturePermissionModels.map((permission) => (
                        <label 
                          key={permission.permissionId} 
                          className={cn(
                            "flex items-center space-x-2",
                            isLoading && "opacity-50 cursor-not-allowed"
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={formData.featurePermissions
                              .find(fp => fp.featureId === feature.featureId)
                              ?.permissions.includes(permission.permissionId) || false}
                            onChange={(e) => handlePermissionChange(feature.featureId, permission.permissionId, e.target.checked)}
                            className="rounded border-input"
                            disabled={isLoading}
                          />
                          <span className="text-sm text-foreground">{permission.permissionName}</span>
                        </label>
                      ))}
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
