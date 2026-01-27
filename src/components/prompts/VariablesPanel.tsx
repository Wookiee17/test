import type { DragEvent } from "react";
import { useState } from "react";
import { ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import type { PromptVariable } from "./PromptsPageView";

interface VariablesPanelProps {
    variables: PromptVariable[];
    onVariableClick?: (variableName: string) => void;
}

export function VariablesPanel({ variables, onVariableClick }: VariablesPanelProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const handleDragStart = (e: DragEvent<HTMLDivElement>, variableName: string) => {
        // Include the braces in the drag data
        e.dataTransfer.setData("text/plain", `{{${variableName}}}`);
        e.dataTransfer.effectAllowed = "copy";
    };

    const handleClick = (variableName: string) => {
        if (onVariableClick) {
            onVariableClick(variableName);
        }
    };

    return (
        <div
            className={
                isCollapsed
                    ? "w-12 h-full bg-teams/80 backdrop-blur-sm border-r border-teams-divider flex flex-col"
                    : "w-56 h-full bg-teams/80 backdrop-blur-sm border-r border-teams-divider flex flex-col"
            }
        >
            {/* Header */}
            <div className="p-4 border-b border-teams-divider bg-gradient-to-r from-teams-hover/30 to-transparent">
                <div className={isCollapsed ? "flex items-center justify-center" : "flex items-start justify-between gap-2"}>
                    {!isCollapsed && (
                        <div>
                            <h2 className="text-xs font-bold text-foreground">Variables</h2>
                            <p className="text-xs text-muted-foreground mt-0.5">Click or drag to insert</p>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={() => setIsCollapsed((v) => !v)}
                        className={
                            isCollapsed
                                ? "w-8 h-8 rounded-lg flex items-center justify-center bg-teams-hover/60 hover:bg-teams-hover teams-transition"
                                : "w-8 h-8 rounded-lg flex items-center justify-center bg-teams-hover/60 hover:bg-teams-hover teams-transition mt-0.5"
                        }
                        aria-label={isCollapsed ? "Expand variables" : "Collapse variables"}
                        title={isCollapsed ? "Expand" : "Collapse"}
                    >
                        {isCollapsed ? (
                            <ChevronRight className="w-4 h-4 text-foreground" />
                        ) : (
                            <ChevronLeft className="w-4 h-4 text-foreground" />
                        )}
                    </button>
                </div>
            </div>

            {/* Variables Content */}
            {!isCollapsed && (
                <div className="flex-1 overflow-y-auto p-2">
                    <div className="rounded-xl border border-teams-divider/50 p-2 bg-teams-hover/20">
                        <div className="space-y-0.5">
                            {variables.length > 0 ? (
                                variables.map((variable) => (
                                    <div
                                        key={variable.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, variable.name)}
                                        onClick={() => handleClick(variable.name)}
                                        className="group flex items-center gap-2 text-sm py-1.5 px-2 rounded-lg hover:bg-teams-hover cursor-pointer teams-transition border border-transparent hover:border-teams-divider/50 select-none"
                                    >
                                        <GripVertical className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity cursor-grab shrink-0" />
                                        <div className="font-mono text-xs text-foreground truncate">
                                            {`{{${variable.name}}}`}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-xs text-muted-foreground italic py-2 text-center">
                                    No variables available
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default VariablesPanel;

