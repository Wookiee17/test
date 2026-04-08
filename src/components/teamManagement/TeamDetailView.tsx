import { UsersRound, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Team } from "@/types";
import ChatHeader from "@/components/ChatHeader";
import { getAvatarColor } from "./TeamList";

interface TeamDetailViewProps {
  team: Team | null;
}

export default function TeamDetailView({ team }: TeamDetailViewProps) {
  const navigate = useNavigate();

  if (!team) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader chatName="Teams" />
        <div className="flex-1 p-6 bg-background flex flex-col items-center justify-center">
          <div className="text-center">
            <div className="bg-teams-hover w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <UsersRound className="w-8 h-8 text-teams-primary" />
            </div>
            <h2 className="font-semibold mb-2">No Team Selected</h2>
            <p className="text-muted-foreground max-w-md">
              Please select a team from the list to view its details.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const manager = team.manager;
  const memberUsers = team.members || [];

  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName={team.name}
        leftContent={
          <button
            onClick={() => navigate("/teams")}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md text-muted-foreground hover:bg-teams-hover transition-colors whitespace-nowrap"
            title="Back to teams list"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        }
      />
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
            <h2 className="font-medium mb-4">Team Details</h2>
            <dl className="space-y-4">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Team Name
                </dt>
                <dd className="mt-1 text-sm">{team.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Manager
                </dt>
                <dd className="mt-1">
                  {manager ? (
                    <div className="flex items-center gap-3 p-2 rounded-md">
                      <div className={`w-8 h-8 rounded-full ${getAvatarColor(manager.firstName + manager.lastName)} flex items-center justify-center text-white text-xs font-medium`}>
                        {manager.firstName?.[0]}{manager.lastName?.[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {manager.firstName} {manager.lastName}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm">Not assigned</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
            <h2 className="font-medium mb-4">
              Members ({memberUsers.length})
            </h2>
            {memberUsers.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No members assigned to this team.
              </p>
            ) : (
              <div className="space-y-3">
                {memberUsers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-teams-hover transition-colors"
                  >
                    <div className={`w-8 h-8 rounded-full ${getAvatarColor(member.firstName + member.lastName)} flex items-center justify-center text-white text-xs font-medium`}>
                      {member.firstName?.[0]}
                      {member.lastName?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {member.firstName} {member.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {member.email}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
