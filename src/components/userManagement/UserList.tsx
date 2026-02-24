import { useState, useEffect } from "react";
import { Search, Filter, Plus, MoreHorizontal, Pencil, RefreshCw } from "lucide-react";
import { format } from "date-fns";
import { API_BASE_URL, cn } from "@/lib/utils";
import { toast } from "@/components/ui/use-toast";
import {
  Company,
  Group,
  GroupQuestionModel,
  User,
  Role,
  RoleResponseModel,
} from "@/types";
import AddUserForm from "./AddUserForm";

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
  selectedUser: User | null;
  handleUserClick: (user: User) => void;
  handleEditClick: (userData: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    canAccess: boolean;
    roles: { roleId: string }[];
  }) => void;
  users?: User[];
  className?: string;
  selectedSecondaryItem: string | null;
  onAddUser?: (userData: {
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
};

export default function UserList({
  selectedUser,
  handleUserClick,
  handleEditClick,
  users,
  onAddUser,
  fetchRoles,
  isLoading,
}: SecondaryNavProps) {
  const [searchValue, setSearchValue] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [importingUsers, setImportingUsers] = useState(false);

  const handleAddUser = (userData: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    linkedin: string;
    canAccess: boolean;
    roleList: { roleId: string }[];
  }) => {
    onAddUser?.(userData);
    setShowAddForm(false);
  };

  const handleImportUsers = async () => {
    try {
      setImportingUsers(true);
      
      // Get authToken from localStorage
      const authToken = localStorage.getItem('authToken') || ''; // Default token as fallback
      
      // Call the /6F82B4CC endpoint for importing users
      await fetch(`${API_BASE_URL}/6F82B4CC`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authToken': authToken
        },
      });
      
      // No need to check response.ok since there will be no response
      // Just show success message
      toast({ title: 'Sync Users', description: 'Users import process started successfully' });
    } catch (error) {
      console.error('Error importing users:', error);
      toast({ variant: 'destructive', title: 'Sync Users', description: 'Failed to start user import process' });
    } finally {
      setImportingUsers(false);
    }
  };

  const filteredUsers = users?.filter(
    (user) =>
      (user.firstName + " " + user.lastName).toLowerCase().includes(searchValue.toLowerCase()) ||
      user.email.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="font-semibold">Users</h2>
        <div className="flex gap-2">
          {/* <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition">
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
      <div className="px-4 mb-2">
        <button
          onClick={handleImportUsers}
          disabled={importingUsers}
          className="w-full h-9 rounded-md bg-primary text-sm bg-teams-icon-hover text-white teams-transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className="w-4 h-4" />
          {importingUsers ? "Syncing..." : "Sync Users"}
        </button>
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
          <div className="flex items-center justify-center h-32">
            <div className="flex flex-col items-center gap-2">
              <RefreshCw className="w-6 h-6 animate-spin text-teams-icon-hover" />
              <p className="text-xs text-muted-foreground">Loading users...</p>
            </div>
          </div>
        ) : filteredUsers?.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <p className="text-xs text-muted-foreground">No users found</p>
          </div>
        ) : (
          filteredUsers?.map((user) => (
            <div
              key={user.id}
              className={cn(
                "px-4 py-3 cursor-pointer teams-transition group",
                selectedUser?.id === user.id
                  ? "bg-teams-hover"
                  : "hover:bg-teams-hover"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className="flex-1 min-w-0"
                  onClick={() => handleUserClick(user)}
                >
                  <div className="min-w-0">
                    <h3 className={cn("text-sm font-medium truncate")}>
                      {user.firstName + " " + user.lastName}
                    </h3>
                    <p className={cn("text-xs text-muted-foreground truncate mt-1")}>
                      {user.email}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {user.canAccess && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                          App Access
                        </span>
                      )}
                      {user.roles.map((role) => (
                        <span 
                          key={role.id} 
                          className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {role.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditClick({
                      id: user.id,
                      firstName: user.firstName,
                      lastName: user.lastName,
                      email: user.email,
                      canAccess: user.canAccess,
                      roles: user.roles.map((role) => ({ roleId: role.id })),
                    });
                  }}
                  className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-teams-hover/50 teams-transition shrink-0 opacity-0 group-hover:opacity-100"
                >
                  <Pencil className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showAddForm && (
        <AddUserForm
          onClose={() => setShowAddForm(false)}
          onSubmit={handleAddUser}
          fetchRoles={fetchRoles}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}

