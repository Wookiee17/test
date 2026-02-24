import { Users, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { RoleRecord, RoleStatus } from "./roles.data";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface RoleHeaderProps {
    role: RoleRecord | null;
    titleOverwrite?: string;
    onEdit?: () => void;
    onDelete?: () => void;
}

const statusTone: Record<RoleStatus, string> = {
    active: "bg-emerald-500/15 text-emerald-600",
    inactive: "bg-slate-500/15 text-slate-600",
};

export default function RoleHeader({ role, titleOverwrite, onEdit, onDelete }: RoleHeaderProps) {
    // Simplified header for add/edit form title
    if (titleOverwrite) {
        return (
            <div className="h-14 border-b border-teams-divider px-4 flex items-center bg-teams">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md shrink-0">
                        <Users className="w-4 h-4 text-white" />
                    </div>
                    <h2 className="font-semibold text-[15px]">{titleOverwrite}</h2>
                </div>
            </div>
        );
    }

    if (!role) {
        return (
            <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md">
                        <Users className="w-4 h-4 text-white" />
                    </div>
                    <h2 className="font-semibold text-muted-foreground">Select a handover</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="h-14 border-b border-teams-divider px-4 flex items-center justify-between bg-teams">
            <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md shrink-0">
                    <Users className="w-4 h-4 text-white" />
                </div>
                <div className="flex items-center gap-3 min-w-0">
                    <h2 className="font-semibold text-[15px] truncate max-w-[300px]" title={role.name}>
                        {role.name}
                    </h2>
                    <span className={`text-[11px] px-2 py-0.5 rounded-full capitalize shrink-0 font-medium ${statusTone[role.status]}`}>
                        {role.status}
                    </span>
                </div>
            </div>

            {onEdit && onDelete && (
                <div className="flex items-center gap-2 shrink-0">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 hover:bg-teams-hover text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
                            >
                                <MoreHorizontal className="w-4 h-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 bg-teams border-teams-border shadow-md">
                            <DropdownMenuItem onClick={onEdit} className="cursor-pointer hover:bg-teams-hover">
                                <Pencil className="w-4 h-4 mr-2" />
                                Edit Handover
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                onClick={onDelete}
                                className="cursor-pointer text-red-500 hover:bg-red-500/10 focus:bg-red-500/10 focus:text-red-500"
                            >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete Handover
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            )}
        </div>
    );
}
