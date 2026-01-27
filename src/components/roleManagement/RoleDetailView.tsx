import { RoleResponseModel } from "@/types";
import { format } from "date-fns";
import { RollerCoaster, User, UserRoundCog } from "lucide-react";
import ChatHeader from "@/components/ChatHeader";

interface RoleDetailViewProps {
  role: RoleResponseModel;
  onEdit: () => void;
}

export default function RoleDetailView({ role, onEdit }: RoleDetailViewProps) {
  if (!role) {
    return (
      <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
        <ChatHeader chatName="Roles" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center p-8">
            <UserRoundCog className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground max-w-md">
              Select a role from the list to view its details.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-teams overflow-hidden">
      <ChatHeader
        chatName={role?.name || "Roles"}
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
        <div className="max-w-3xl mx-auto">
        {/* <div className="flex justify-between items-center mb-6">
          <h1 className="text-xs font-semibold">{role?.name}</h1>
          <button
            onClick={onEdit}
            className="px-4 py-2 bg-teams-primary text-white rounded-md hover:bg-teams-primary/90 transition-colors"
          >
            Edit Role
          </button>
        </div> */}

        <div className="space-y-6">
          <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
            <h2 className="text-xs font-medium mb-4">Role Details</h2>
            <dl className="space-y-4">
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Role Name
                </dt>
                <dd className="mt-1 text-sm">{role?.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Status
                </dt>
                <dd className="mt-1 text-sm">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      role?.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {role?.isActive ? "Active" : "Inactive"}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">
                  Sequence Number
                </dt>
                <dd className="mt-1 text-sm">{role?.showSequence}</dd>
              </div>
              {/* <div>
                <dt className="text-xs font-medium text-muted-foreground">Created Date</dt>
                <dd className="mt-1 text-sm">
                  {format(new Date(role?.createdDate), 'MMM d, yyyy h:mm a')}
                </dd>
              </div> */}
              {/* <div>
                <dt className="text-xs font-medium text-muted-foreground">Last Modified</dt>
                <dd className="mt-1 text-sm">
                  {format(new Date(role.modifiedDate), 'MMM d, yyyy h:mm a')}
                </dd>
              </div> */}
            </dl>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

