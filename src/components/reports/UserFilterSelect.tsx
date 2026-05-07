import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Skeleton } from "@/components/ui/skeleton";
import { API_BASE_URL } from "@/lib/utils";
import type { User } from "@/types";

interface UserFilterSelectProps {
  selectedUserIds: string[];
  onSelect: (userIds: string[]) => void;
}

const UserFilterSelect: React.FC<UserFilterSelectProps> = ({
  selectedUserIds,
  onSelect,
}) => {
  const [open, setOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const hasFetched = useRef(false);

  // Fetch users on first open
  useEffect(() => {
    if (!open || hasFetched.current) return;
    hasFetched.current = true;
    setLoading(true);
    const token = localStorage.getItem("authToken") || "";
    fetch(`${API_BASE_URL}/345C8531`, { headers: { authToken: token } })
      .then((res) => { if (res.ok) return res.json(); })
      .then((data) => { if (Array.isArray(data)) setUsers(data.filter((u: User) => u.isActive && u.canAccess)); })
      .catch(() => { /* silent failure */ })
      .finally(() => setLoading(false));
  }, [open]);

  const selectedUsers = users.filter((u) => selectedUserIds.includes(u.id));

  const triggerLabel =
    selectedUsers.length === 0
      ? "All Users"
      : selectedUsers.length === 1
        ? `${selectedUsers[0].firstName} ${selectedUsers[0].lastName}`
        : `${selectedUsers.length} Users`;

  const handleToggle = (userId: string) => {
    if (selectedUserIds.includes(userId)) {
      onSelect(selectedUserIds.filter((id) => id !== userId));
    } else {
      onSelect([...selectedUserIds, userId]);
    }
  };

  const handleClearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect([]);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full font-medium transition-all duration-200",
            "border border-teams-border/60 bg-teams-surface/40 shadow-sm",
            "hover:bg-teams-hover/60 hover:text-teams-foreground focus:outline-none focus-visible:ring-2",
            selectedUserIds.length > 0
              ? "text-teams-accent border-teams-accent/40 bg-teams-accent/10"
              : "text-teams-muted"
          )}
          aria-label="Filter by user"
          aria-expanded={open}
        >
          <span>{triggerLabel}</span>
          {selectedUserIds.length > 0 ? (
            <X className="h-3 w-3 text-teams-muted hover:text-teams-foreground" onClick={handleClearAll} />
          ) : (
            <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-0 bg-popover border-teams-border/60 shadow-xl" align="end">
        <Command className="bg-popover">
          <CommandInput
            placeholder="Search users..."
            className="text-xs border-b border-teams-border/40 h-8"
          />
          <CommandList>
            <CommandEmpty className="py-3 text-center text-xs text-teams-muted">
              No users found.
            </CommandEmpty>
            <CommandGroup>
              {loading ? (
                <div className="px-2 py-1.5 space-y-1.5">
                  <Skeleton className="h-5 w-full rounded" />
                  <Skeleton className="h-5 w-3/4 rounded" />
                  <Skeleton className="h-5 w-5/6 rounded" />
                </div>
              ) : (
                <>
                  <CommandItem
                    value="all-users"
                    onSelect={() => onSelect([])}
                    className="text-xs cursor-pointer"
                  >
                    <Check
                      className={cn(
                        "mr-2 h-3.5 w-3.5",
                        selectedUserIds.length === 0 ? "opacity-100 text-teams-accent" : "opacity-0"
                      )}
                    />
                    All Users
                  </CommandItem>
                  {users.map((user) => (
                    <CommandItem
                      key={user.id}
                      value={`${user.firstName} ${user.lastName}`}
                      onSelect={() => handleToggle(user.id)}
                      className="text-xs cursor-pointer"
                    >
                      <Check
                        className={cn(
                          "mr-2 h-3.5 w-3.5",
                          selectedUserIds.includes(user.id) ? "opacity-100 text-teams-accent" : "opacity-0"
                        )}
                      />
                      {user.firstName} {user.lastName}
                    </CommandItem>
                  ))}
                </>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default UserFilterSelect;
