import React, { useState, useEffect } from 'react';
import { X, Search } from 'lucide-react';
import { RoleResponseModel } from '../../types';

interface AddUserFormProps {
  onClose: () => void;
  onSubmit: (userData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    linkedin: string;
    canAccess: boolean;
    roleList: { roleId: string }[];
  }) => void;
  fetchRoles: () => Promise<RoleResponseModel[]>;
  isLoading?: boolean;
}

export default function AddUserForm({ onClose, onSubmit, fetchRoles, isLoading = false }: AddUserFormProps) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    linkedin: '',
    canAccess: false,
    selectedRoles: [] as string[]
  });

  const [roles, setRoles] = useState<RoleResponseModel[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      setLoadingRoles(true);
      try {
        const rolesData = await fetchRoles();
        if (isMounted) setRoles(rolesData);
      } catch (err) {
        if (isMounted) setError('Failed to load roles');
      } finally {
        if (isMounted) setLoadingRoles(false);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, [fetchRoles]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      phone: formData.phone,
      linkedin: formData.linkedin,
      canAccess: formData.canAccess,
      roleList: formData.selectedRoles.map((roleId) => ({ roleId }))
    });
  };

  const handleRoleToggle = (roleId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedRoles: prev.selectedRoles.includes(roleId)
        ? prev.selectedRoles.filter((id) => id !== roleId)
        : [...prev.selectedRoles, roleId]
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-background w-full max-w-md rounded-lg shadow-lg">
        <div className="flex justify-between items-center p-4 border-b border-teams-divider">
          <h2 className="font-semibold text-foreground">Add New User</h2>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">First Name</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                required
                disabled={isLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-foreground">Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                disabled={isLoading}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              required
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">LinkedIn URL <span className="text-muted-foreground font-normal">(Optional)</span></label>
            <div className="flex items-center gap-2">
              <input
                type="url"
                placeholder="https://www.linkedin.com/in/username"
                value={formData.linkedin}
                onChange={(e) => setFormData(prev => ({ ...prev, linkedin: e.target.value }))}
                className="flex-1 h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
                disabled={isLoading}
              />
              <button
                type="button"
                title="Search LinkedIn"
                onClick={() => {
                  const fn = formData.firstName?.includes('@') ? formData.firstName.split('@')[0] : formData.firstName;
                  const ln = formData.lastName?.includes('@') ? formData.lastName.split('@')[0] : formData.lastName;
                  const domain = formData.email?.includes('@') ? formData.email.split('@')[1] : '';
                  const keywords = [fn, ln, domain].filter(Boolean).join(' ');
                  if (keywords.trim()) {
                    window.open(`https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(keywords.trim())}`, '_blank');
                  }
                }}
                className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-md bg-teams-input hover:bg-primary hover:text-white text-foreground border border-input teams-transition"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Phone <span className="text-muted-foreground font-normal">(Optional)</span></label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full h-9 px-3 rounded-md bg-teams-input text-foreground text-sm border border-input focus:outline-none focus:ring-1 focus:ring-ring"
              disabled={isLoading}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Can Access the app</label>
            <input

              type="checkbox"
              checked={formData.canAccess}
              onChange={(e) => setFormData(prev => ({ ...prev, canAccess: e.target.checked }))}
              className="rounded border-input focus:ring-ring"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-foreground">Roles</label>
            {loadingRoles ? (
              <div className="text-xs text-muted-foreground">Loading roles...</div>
            ) : error ? (
              <div className="text-xs text-red-500">{error}</div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto border border-input rounded-md p-2">
                {roles.map((role) => (
                  <label key={role.id} className="flex items-center space-x-2 p-1 hover:bg-teams-hover rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.selectedRoles.includes(role.id!)}
                      onChange={() => handleRoleToggle(role.id!)}
                      className="rounded border-input focus:ring-ring"
                      disabled={isLoading}
                    />
                    <span className="text-xs text-foreground">{role.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-md text-sm text-foreground bg-teams-hover teams-transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md text-sm bg-teams-icon-hover text-white teams-transition"
            >
              Add User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

