import { useState, useRef, useEffect } from "react";
import { X, Search, Check, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Team, User } from "@/types";
import ChatHeader from "@/components/ChatHeader";

interface EditTeamFormProps {
  team: Team;
  users: User[];
  onSubmit: (teamData: {
    id: string;
    name: string;
    managerUserId: string;
    memberUserIds: string[];
  }) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function EditTeamForm({
  team,
  users,
  onSubmit,
  onCancel,
  isLoading,
}: EditTeamFormProps) {
  const initialManager = users.find((u) => u.id === team.manager?.id) || null;
  const initialMembers = (team.members || [])
    .map((m) => users.find((u) => u.id === m.id))
    .filter(Boolean) as User[];

  const [name, setName] = useState(team.name);
  const [managerSearch, setManagerSearch] = useState("");
  const [selectedManager, setSelectedManager] = useState<User | null>(initialManager);
  const [showManagerDropdown, setShowManagerDropdown] = useState(false);
  const [memberSearch, setMemberSearch] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<User[]>(initialMembers);
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);
  const [nameError, setNameError] = useState("");
  const [managerError, setManagerError] = useState("");

  const managerRef = useRef<HTMLDivElement>(null);
  const memberRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (managerRef.current && !managerRef.current.contains(e.target as Node)) {
        setShowManagerDropdown(false);
      }
      if (memberRef.current && !memberRef.current.contains(e.target as Node)) {
        setShowMemberDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredManagerUsers = users.filter(
    (u) =>
      !selectedMembers.some((m) => m.id === u.id) &&
      (u.firstName + " " + u.lastName + " " + u.email)
        .toLowerCase()
        .includes(managerSearch.toLowerCase())
  );

  const filteredMemberUsers = users.filter(
    (u) =>
      u.id !== selectedManager?.id &&
      (u.firstName + " " + u.lastName + " " + u.email)
        .toLowerCase()
        .includes(memberSearch.toLowerCase())
  );

  const toggleMember = (user: User) => {
    setSelectedMembers((prev) =>
      prev.some((m) => m.id === user.id)
        ? prev.filter((m) => m.id !== user.id)
        : [...prev, user]
    );
  };

  const removeMember = (userId: string) => {
    setSelectedMembers((prev) => prev.filter((m) => m.id !== userId));
  };

  const handleSubmit = () => {
    let hasError = false;
    if (!name.trim()) {
      setNameError("Team name is required");
      hasError = true;
    } else {
      setNameError("");
    }
    if (!selectedManager) {
      setManagerError("Please select a manager");
      hasError = true;
    } else {
      setManagerError("");
    }
    if (hasError) return;

    onSubmit({
      id: team.id,
      name: name.trim(),
      managerUserId: selectedManager!.id,
      memberUserIds: selectedMembers.map((m) => m.id),
    });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName={`Edit: ${team.name}`}
        leftContent={
          <button
            onClick={onCancel}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md text-muted-foreground hover:bg-teams-hover transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Cancel
          </button>
        }
      />
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
            <h2 className="font-medium mb-4">Edit Team</h2>
            <div className="space-y-4">
              {/* Team Name */}
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Team Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (e.target.value.trim()) setNameError("");
                  }}
                  className="w-full h-9 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {nameError && (
                  <p className="text-xs text-red-500 mt-1">{nameError}</p>
                )}
              </div>

              {/* Manager Selection */}
              <div ref={managerRef}>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Manager <span className="text-red-500">*</span>
                </label>
                {selectedManager ? (
                  <div className="flex items-center gap-2 p-2 rounded-md bg-teams-input">
                    <span className="text-sm flex-1">
                      {selectedManager.firstName} {selectedManager.lastName} ({selectedManager.email})
                    </span>
                    <button
                      onClick={() => {
                        setSelectedManager(null);
                        setManagerSearch("");
                      }}
                      className="w-5 h-5 rounded-full flex items-center justify-center hover:bg-teams-hover"
                    >
                      <X className="w-3 h-3 text-muted-foreground" />
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={managerSearch}
                      onChange={(e) => setManagerSearch(e.target.value)}
                      onFocus={() => setShowManagerDropdown(true)}
                      placeholder="Search for a manager..."
                      className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                )}
                {managerError && (
                  <p className="text-xs text-red-500 mt-1">{managerError}</p>
                )}
                {showManagerDropdown && !selectedManager && (
                  <div className="mt-1 max-h-48 overflow-y-auto border border-border rounded-md bg-background shadow-md">
                    {filteredManagerUsers.length === 0 ? (
                      <p className="p-3 text-xs text-muted-foreground">
                        No users found
                      </p>
                    ) : (
                      filteredManagerUsers.map((user) => (
                        <div
                          key={user.id}
                          onClick={() => {
                            setSelectedManager(user);
                            setShowManagerDropdown(false);
                            setManagerSearch("");
                            setManagerError("");
                          }}
                          className="px-3 py-2 cursor-pointer hover:bg-teams-hover transition-colors"
                        >
                          <p className="text-sm">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Members Selection */}
              <div ref={memberRef}>
                <label className="block text-xs font-medium text-muted-foreground mb-1">
                  Members
                </label>
                {selectedMembers.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-2">
                    {selectedMembers.map((member) => (
                      <span
                        key={member.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        {member.firstName} {member.lastName}
                        <button
                          onClick={() => removeMember(member.id)}
                          className="w-3.5 h-3.5 rounded-full flex items-center justify-center hover:bg-blue-200"
                        >
                          <X className="w-2.5 h-2.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="text"
                    value={memberSearch}
                    onChange={(e) => setMemberSearch(e.target.value)}
                    onFocus={() => setShowMemberDropdown(true)}
                    placeholder="Search for members..."
                    className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                {showMemberDropdown && (
                  <div className="mt-1 max-h-48 overflow-y-auto border border-border rounded-md bg-background shadow-md">
                    {filteredMemberUsers.length === 0 ? (
                      <p className="p-3 text-xs text-muted-foreground">
                        No users found
                      </p>
                    ) : (
                      filteredMemberUsers.map((user) => {
                        const isSelected = selectedMembers.some(
                          (m) => m.id === user.id
                        );
                        return (
                          <div
                            key={user.id}
                            onClick={() => toggleMember(user)}
                            className={cn(
                              "px-3 py-2 cursor-pointer hover:bg-teams-hover transition-colors flex items-center justify-between",
                              isSelected && "bg-teams-hover/50"
                            )}
                          >
                            <div>
                              <p className="text-sm">
                                {user.firstName} {user.lastName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                            {isSelected && (
                              <Check className="w-4 h-4 text-teams-icon-hover" />
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-border">
              <button
                onClick={onCancel}
                className="px-4 py-2 text-sm font-medium rounded-md text-muted-foreground hover:bg-teams-hover transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="px-4 py-2 text-sm font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors disabled:opacity-50"
              >
                {isLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
