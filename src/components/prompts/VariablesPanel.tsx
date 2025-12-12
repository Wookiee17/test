import { DragEvent } from "react";
import { Building2, User, GripVertical } from "lucide-react";
import type { PromptVariable } from "./PromptsPageView";

interface VariablesPanelProps {
    variables: PromptVariable[];
    onVariableClick?: (variableName: string) => void;
}

export function VariablesPanel({ variables, onVariableClick }: VariablesPanelProps) {
    const orgVariables = variables.filter((v) => v.type === "org");
    const userVariables = variables.filter((v) => v.type === "user");

    const handleDragStart = (e: DragEvent<HTMLDivElement>, variableName: string) => {
        e.dataTransfer.setData("text/plain", variableName);
        e.dataTransfer.effectAllowed = "copy";
    };

    const handleClick = (variableName: string) => {
        if (onVariableClick) {
            onVariableClick(variableName);
        }
    };

    return (
        <div className="w-56 h-full bg-teams/80 backdrop-blur-sm border-r border-teams-divider flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-teams-divider bg-gradient-to-r from-primary/5 to-transparent">
                <h2 className="text-sm font-bold text-foreground">Variables</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Click or drag to insert</p>
            </div>

            {/* Variables Content */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {/* Org Variables Section */}
                <div className="rounded-xl border border-teams-divider/50 p-3 bg-gradient-to-br from-blue-500/5 to-transparent">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg bg-blue-500/10 flex items-center justify-center">
                            <Building2 className="w-3.5 h-3.5 text-blue-500" />
                        </div>
                        <h3 className="text-xs font-semibold text-foreground">Org Variables</h3>
                    </div>
                    <div className="space-y-1">
                        {orgVariables.length > 0 ? (
                            orgVariables.map((variable) => (
                                <div
                                    key={variable.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, variable.name)}
                                    onClick={() => handleClick(variable.name)}
                                    className="group flex items-center gap-2 text-sm py-2 px-2.5 rounded-lg hover:bg-blue-500/10 cursor-pointer teams-transition border border-transparent hover:border-blue-500/20 select-none"
                                >
                                    <GripVertical className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-grab shrink-0" />
                                    <span className="text-base shrink-0">{variable.icon || "📎"}</span>
                                    <div className="font-mono text-xs text-blue-600 dark:text-blue-400 truncate">
                                        {`{{${variable.name}}}`}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-xs text-muted-foreground italic py-2">
                                No org variables
                            </div>
                        )}
                    </div>
                </div>

                {/* User Variables Section */}
                <div className="rounded-xl border border-teams-divider/50 p-3 bg-gradient-to-br from-green-500/5 to-transparent">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="w-6 h-6 rounded-lg bg-green-500/10 flex items-center justify-center">
                            <User className="w-3.5 h-3.5 text-green-500" />
                        </div>
                        <h3 className="text-xs font-semibold text-foreground">User Variables</h3>
                    </div>
                    <div className="space-y-1">
                        {userVariables.length > 0 ? (
                            userVariables.map((variable) => (
                                <div
                                    key={variable.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, variable.name)}
                                    onClick={() => handleClick(variable.name)}
                                    className="group flex items-center gap-2 text-sm py-2 px-2.5 rounded-lg hover:bg-green-500/10 cursor-pointer teams-transition border border-transparent hover:border-green-500/20 select-none"
                                >
                                    <GripVertical className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-grab shrink-0" />
                                    <span className="text-base shrink-0">{variable.icon || "📎"}</span>
                                    <div className="font-mono text-xs text-green-600 dark:text-green-400 truncate">
                                        {`{{${variable.name}}}`}
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="text-xs text-muted-foreground italic py-2">
                                No user variables
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default VariablesPanel;
