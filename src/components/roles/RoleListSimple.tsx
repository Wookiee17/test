import { useState, useMemo, useRef, useEffect } from "react";
import { Search, Filter, Plus, Pencil, Trash2, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { RoleRecord } from "./roles.data";

interface RoleListSimpleProps {
    roles: RoleRecord[];
    selectedRoleId: string;
    onSelectRole: (id: string) => void;
    search: string;
    onSearchChange: (value: string) => void;
    status: "all" | "active" | "inactive";
    onStatusChange: (value: "all" | "active" | "inactive") => void;
    onAddRole: () => void;
    onEditRole: (id: string, event: React.MouseEvent) => void;
    onDeleteRole: (id: string, event: React.MouseEvent) => void;
    className?: string;
}

export default function RoleListSimple({
    roles,
    selectedRoleId,
    onSelectRole,
    search,
    onSearchChange,
    status,
    onStatusChange,
    onAddRole,
    onEditRole,
    onDeleteRole,
    className,
}: RoleListSimpleProps) {
    const [showFilters, setShowFilters] = useState(false);
    const filterButtonRef = useRef<HTMLButtonElement>(null);
    const filterDropdownRef = useRef<HTMLDivElement>(null);

    // Close filter on outside click
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                filterDropdownRef.current &&
                !filterDropdownRef.current.contains(e.target as Node) &&
                filterButtonRef.current &&
                !filterButtonRef.current.contains(e.target as Node)
            ) {
                setShowFilters(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const filteredRoles = useMemo(() => {
        const query = search.toLowerCase();
        return roles.filter((role) => {
            const matchesSearch = !query || role.name.toLowerCase().includes(query);
            const matchesStatus = status === "all" || role.status === status;
            return matchesSearch && matchesStatus;
        });
    }, [roles, search, status]);

    const hasActiveFilter = status !== "all";

    return (
        <div className={cn("w-80 h-full bg-teams border-r border-teams-divider flex flex-col transition-all duration-300 ease-in-out", className)}>
            {/* Header */}
            <div className="p-4 flex justify-between items-center">
                <h2 className="text-[20px] font-semibold">Handovers</h2>
                <div className="flex gap-2">
                    <button
                        ref={filterButtonRef}
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn(
                            "relative w-8 h-8 rounded-md flex items-center justify-center teams-transition",
                            hasActiveFilter ? "bg-teams-icon-hover text-white" : "bg-teams-hover"
                        )}
                        title="Filter handovers"
                    >
                        <Filter className="w-5 h-5" />
                        {hasActiveFilter && (
                            <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full border border-white bg-teams-icon-hover" />
                        )}
                    </button>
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
                {hasActiveFilter && (
                    <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-1">
                            <span className="text-xs text-muted-foreground">Filtered by:</span>
                            <span className="px-2 py-1 bg-teams-icon-hover text-white text-xs rounded-md capitalize">
                                {status}
                            </span>
                        </div>
                        <button
                            onClick={() => onStatusChange("all")}
                            className="text-xs text-muted-foreground hover:text-foreground teams-transition"
                        >
                            Clear filter
                        </button>
                    </div>
                )}
            </div>

            {/* Inline Filter Dropdown */}
            {showFilters && (
                <div ref={filterDropdownRef} className="mx-4 mb-3 p-3 bg-teams-hover rounded-md">
                    <div className="flex justify-between items-center mb-2">
                        <div className="text-xs font-medium">Filter handovers</div>
                        <button
                            onClick={() => setShowFilters(false)}
                            className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-teams-selected teams-transition"
                        >
                            <X className="w-4 h-4 text-foreground" />
                        </button>
                    </div>
                    <div className="text-xs text-muted-foreground mb-2">By Status</div>
                    <div className="flex flex-col gap-1">
                        {(["all", "active", "inactive"] as const).map((s) => (
                            <button
                                key={s}
                                onClick={() => {
                                    onStatusChange(s);
                                    setShowFilters(false);
                                }}
                                className={cn(
                                    "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm teams-transition",
                                    status === s
                                        ? "bg-teams-icon-hover text-white"
                                        : "hover:bg-teams-selected"
                                )}
                            >
                                <span className="capitalize">{s === "all" ? "All Statuses" : s}</span>
                                {status === s && <Check className="w-4 h-4 flex-shrink-0" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Role List */}
            <div className="flex-1 overflow-y-auto">
                <div className="flex flex-col">
                    {filteredRoles.length > 0 ? (
                        filteredRoles.map((role) => {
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
                        })
                    ) : (
                        <div className="p-8 text-center flex flex-col items-center justify-center">
                            <div className="bg-teams-hover rounded-full p-4 mb-3">
                                <Search className="w-6 h-6 text-muted-foreground" />
                            </div>
                            <p className="text-sm font-medium">No handovers found</p>
                            <p className="text-xs text-muted-foreground mt-1 text-center max-w-[200px]">
                                Try adjusting your search or filters.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
