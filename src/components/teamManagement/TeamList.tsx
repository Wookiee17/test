import { useState } from "react";
import { Search, Plus, Loader2, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Team } from "@/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type TeamListProps = {
  teams: Team[];
  selectedTeam: Team | null;
  isLoading: boolean;
  handleTeamClick: (team: Team) => void;
  onAddTeam: () => void;
  onEditTeam: (team: Team) => void;
  onDeleteTeam: (teamId: string, teamName: string) => void;
};

function getInitials(firstName: string, lastName: string) {
  return `${firstName?.[0] || ""}${lastName?.[0] || ""}`.toUpperCase();
}

export function getAvatarColor(name: string) {
  const colors = [
    "bg-blue-500",
    "bg-green-500",
    "bg-purple-500",
    "bg-orange-500",
    "bg-pink-500",
    "bg-teal-500",
    "bg-indigo-500",
    "bg-rose-500",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export default function TeamList({
  teams,
  selectedTeam,
  isLoading,
  handleTeamClick,
  onAddTeam,
  onEditTeam,
  onDeleteTeam,
}: TeamListProps) {
  const [searchValue, setSearchValue] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

  const teamsList = Array.isArray(teams) ? teams : [];
  const filteredTeams = teamsList.filter((team) =>
    team.name.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col">
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="font-semibold">Teams</h2>
        <div className="flex gap-2">
          <button
            onClick={onAddTeam}
            className="w-8 h-8 rounded-md flex items-center justify-center hover:bg-teams-hover teams-transition"
          >
            <Plus className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      <div className="px-4 py-3">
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
              <Loader2 className="w-6 h-6 animate-spin text-teams-icon-hover" />
              <p className="text-xs text-muted-foreground">Loading teams...</p>
            </div>
          </div>
        ) : filteredTeams.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <p className="text-xs text-muted-foreground">
              {searchValue ? "No teams match your search" : "No teams found"}
            </p>
          </div>
        ) : (
          filteredTeams.map((team) => {
            const manager = team.manager;
            const memberUsers = team.members || [];
            const displayMembers = memberUsers.slice(0, 3);
            const overflowCount = memberUsers.length - displayMembers.length;

            return (
              <div
                key={team.id}
                className={cn(
                  "px-4 py-3 cursor-pointer teams-transition group",
                  selectedTeam?.id === team.id
                    ? "bg-teams-hover"
                    : "hover:bg-teams-hover"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                <div
                  className="flex-1 min-w-0"
                  onClick={() => handleTeamClick(team)}
                >
                  <h3 className="text-sm font-medium truncate">{team.name}</h3>
                  {manager && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      Manager: {manager.firstName} {manager.lastName}
                    </p>
                  )}
                  <div className="flex items-center mt-2 gap-2">
                    <div className="flex -space-x-2">
                      {displayMembers.map((member) => (
                        <div
                          key={member.id}
                          className={cn(
                            "w-6 h-6 rounded-full flex items-center justify-center text-white text-[10px] font-medium ring-2 ring-teams",
                            getAvatarColor(member.firstName + member.lastName)
                          )}
                          title={`${member.firstName} ${member.lastName}`}
                        >
                          {getInitials(member.firstName, member.lastName)}
                        </div>
                      ))}
                      {overflowCount > 0 && (
                        <div className="w-6 h-6 rounded-full flex items-center justify-center bg-gray-400 text-white text-[10px] font-medium ring-2 ring-teams">
                          +{overflowCount}
                        </div>
                      )}
                    </div>
                    {memberUsers.length > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {memberUsers.length} member{memberUsers.length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditTeam(team);
                    }}
                    className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-teams-hover/50 teams-transition"
                  >
                    <Pencil className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setDeleteTarget({ id: team.id, name: team.name });
                    }}
                    className="w-7 h-7 rounded-md flex items-center justify-center hover:bg-red-100 teams-transition"
                  >
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-red-600" />
                  </button>
                </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Team</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                if (deleteTarget) {
                  onDeleteTeam(deleteTarget.id, deleteTarget.name);
                  setDeleteTarget(null);
                }
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
