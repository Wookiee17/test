import { User } from "@/types";
import { format } from "date-fns";

interface UserDetailViewProps {
  user: User;
  onEdit: () => void;
}

export default function UserDetailView({ user, onEdit }: UserDetailViewProps) {
  return (
    <div className="flex-1 p-6 bg-background">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">{user?.firstName + " " + user?.lastName}</h1>
          <button
            onClick={onEdit}
            className="px-4 py-2 bg-teams-primary text-white rounded-md hover:bg-teams-primary/90 transition-colors"
          >
            Edit User
          </button>
        </div>

        <div className="space-y-6">
          <div className="bg-card rounded-lg p-6 shadow-sm border border-border">
            <h2 className="text-lg font-medium mb-4">User Details</h2>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Name</dt>
                <dd className="mt-1 text-sm">{user?.firstName + " " + user?.lastName}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                <dd className="mt-1 text-sm">{user?.email}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Role Name</dt>
                <dd className="mt-1 text-sm">
                  {user?.roles && user.roles.length > 0 ? user.roles[0].name : 'No Role Assigned'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Status</dt>
                <dd className="mt-1 text-sm">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user?.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {user?.isActive ? 'Active' : 'Inactive'}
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