import { useMemo } from "react";
import { Search, Plus, Pencil, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { RoleRecord } from "./roles.data";
import { SyncLoader } from "react-spinners";

interface RoleListSimpleProps {
    roles: RoleRecord[];
    selectedRoleId: string;
    onSelectRole: (id: string) => void;
    search: string;
    onSearchChange: (value: string) => void;
    onAddRole: () => void;
    onEditRole: (id: string, event: React.MouseEvent) => void;
    onDeleteRole: (id: string, event: React.MouseEvent) => void;
    isLoading?: boolean;
    className?: string;
}

export default function RoleListSimple({
    roles,
    selectedRoleId,
    onSelectRole,
    search,
    onSearchChange,
    onAddRole,
    onEditRole,
    onDeleteRole,
    isLoading = false,
    className,
}: RoleListSimpleProps) {
    const filteredRoles = useMemo(() => {
        const query = search.toLowerCase();
        return roles.filter((role) => {
            return !query || role.name.toLowerCase().includes(query);
        });
    }, [roles, search]);

    return (
        <div className={cn("w-80 h-full bg-teams border-r border-teams-divider flex flex-col transition-all duration-300 ease-in-out", className)}>
            {/* Header */}
            <div className="p-4 flex justify-between items-center">
                <h2 className="text-[20px] font-semibold">Handovers</h2>
                <div className="flex gap-2">
                    <button
                        onClick={onAddRole}
                        className="w-8 h-8 rounded-md flex items-center justify-center teams-transition bg-teams-hover hover:bg-teams-icon-hover hover:text-white"
                        title="Add handover"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className="px-4 mb-3">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search handovers..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    {search && (
                        <button
                            onClick={() => onSearchChange("")}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover hover:text-white teams-transition"
                        >
                            <X className="w-3 h-3" />
                        </button>
                    )}
                </div>
            </div>

            {/* Role List */}
            <div className="flex-1 overflow-y-auto">
                <div className="flex flex-col">
                    {isLoading && filteredRoles.length === 0 ? (
                        /* Skeleton rows while loading */
                        [65, 50, 75, 55, 70, 60].map((w, i) => (
                            <div
                                key={`skeleton-${i}`}
                                className="px-4 py-3 border-b border-teams-divider animate-pulse"
                            >
                                <div className="flex justify-between items-center w-full">
                                    <div
                                        className="h-4 bg-teams-hover rounded"
                                        style={{ width: `${w}%` }}
                                    />
                                </div>
                            </div>
                        ))
                    ) : filteredRoles.length > 0 ? (
                        <>
                            {filteredRoles.map((role) => {
                                const isSelected = selectedRoleId === role.id;
                                return (
                                    <div
                                        key={role.id}
                                        onClick={() => onSelectRole(role.id)}
                                        className={cn(
                                            "px-4 py-3 cursor-pointer border-b border-teams-divider teams-transition relative group",
                                            isSelected ? "bg-teams-hover" : "hover:bg-teams-hover"
                                        )}
                                    >
                                        {isSelected && (
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-teams-icon-hover rounded-r-sm" />
                                        )}
                                        <div className="flex justify-between items-center w-full">
                                            <h3 className="font-medium text-sm truncate pr-2 flex-1">
                                                {role.name}
                                            </h3>
                                            <div className={cn(
                                                "flex items-center gap-1 teams-transition shrink-0",
                                                isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                                            )}>
                                                <button
                                                    onClick={(e) => onEditRole(role.id, e)}
                                                    className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover hover:text-white teams-transition"
                                                    title="Edit handover"
                                                >
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    onClick={(e) => onDeleteRole(role.id, e)}
                                                    className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-red-500 hover:text-white teams-transition"
                                                    title="Delete handover"
                                                >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            {isLoading && (
                                <div
                                    className="py-4 flex flex-col items-center justify-center"
                                    style={{ minHeight: '80px' }}
                                >
                                    <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                                        <SyncLoader color="#4F46E5" size={8} margin={2} />
                                        <span>Loading handovers...</span>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="p-8 text-center flex flex-col items-center justify-center">
                            <div className="bg-teams-hover rounded-full p-4 mb-3">
                                <Search className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <p className="text-sm font-medium">No handovers found</p>
                            <p className="text-xs text-muted-foreground mt-1 text-center max-w-[200px]">
                                Try adjusting your search.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
