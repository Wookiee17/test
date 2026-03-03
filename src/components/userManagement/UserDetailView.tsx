import { User } from "@/types";
import { format } from "date-fns";
import { User as UserIcon, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ChatHeader from "@/components/ChatHeader";
import { getStatusBadgeClasses } from "@/lib/colors";

interface UserDetailViewProps {
  user?: User | null;
  onEdit: () => void;
}

export default function UserDetailView({ user, onEdit }: UserDetailViewProps) {
  const navigate = useNavigate();
  // If no user is selected, display a message
  if (!user) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader chatName="Users" />
        <div className="flex-1 p-6 bg-background flex flex-col items-center justify-center">
          <div className="text-center">
            <div className="bg-teams-hover w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserIcon className="w-8 h-8 text-teams-primary" />
            </div>
            <h2 className="font-semibold mb-2">No User Selected</h2>
            <p className="text-muted-foreground max-w-md">
              Please select a user from the list to view their details.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Display user details if a user is selected
  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName={user.firstName + " " + user.lastName}
        leftContent={
          <button
            onClick={() => navigate('/u')}
            className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-md text-muted-foreground hover:bg-teams-hover transition-colors whitespace-nowrap"
            title="Back to users list"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
        }
        rightContent={
          <button
            onClick={onEdit}
            className="flex items-center px-3 py-1.5 text-xs font-medium rounded-md bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 transition-colors whitespace-nowrap"
          >
            Edit
          </button>
        }
      />
      <div className="flex-1 overflow-y-auto bg-background p-6">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
            <h2 className="font-medium mb-4">User Details</h2>
            <dl className="space-y-4">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Name</dt>
                <dd className="mt-1 text-sm">{user.firstName + " " + user.lastName}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Email</dt>
                <dd className="mt-1 text-sm">{user.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">LinkedIn</dt>
                <dd className="mt-1 text-sm">
                  {user.linkedin ? (
                    <a
                      href={user.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teams-primary hover:underline break-all"
                    >
                      {user.linkedin}
                    </a>
                  ) : (
                    <span className="text-muted-foreground">Not provided</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Role Name</dt>
                <dd className="mt-1 text-sm">
                  {user.roles && user.roles.length > 0 ? user.roles[0].name : 'No Role Assigned'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Status</dt>
                <dd className="mt-1 text-sm">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.isActive ? getStatusBadgeClasses('success') : getStatusBadgeClasses('error')
                  }`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
