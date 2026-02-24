import { RoleRecord } from "../roles.data";
import { Users, Calendar } from "lucide-react";
import CardActions from "@/components/ui/CardActions";

interface RoleBasicInfoCardProps {
    role: RoleRecord;
}

const formatDate = (value: string) =>
    new Date(value).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });

export default function RoleBasicInfoCard({ role }: RoleBasicInfoCardProps) {
    return (
        <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
            <div className="flex gap-6 mb-4 items-center">
                <div className="flex-shrink-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full border-2 border-teams-border bg-teams-hover flex items-center justify-center">
                        <Users className="w-10 h-10 text-teams-foreground/50" />
                    </div>
                </div>
                <div className="flex-grow space-y-2 min-w-0">
                    <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">
                            Team Size: {role.members} member{role.members === 1 ? '' : 's'}
                        </p>
                    </div>
                    <div className="flex flex-col gap-1 text-sm text-teams-foreground/80">
                        <span>Department: {role.department}</span>
                    </div>
                    <p className="text-xs text-teams-foreground/60 flex flex-row items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Last updated {formatDate(role.updatedAt)}
                    </p>
                </div>
            </div>

            {role.description && (
                <div className="border-t border-teams-border pt-4">
                    <h3 className="text-xs font-medium mb-2">Description</h3>
                    <p className="text-sm text-teams-foreground whitespace-pre-wrap break-words leading-relaxed">
                        {role.description}
                    </p>
                </div>
            )}
            <CardActions cardName="Basic Information" />
        </div>
    );
}
