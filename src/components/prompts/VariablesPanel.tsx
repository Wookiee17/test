import type { DragEvent } from "react";
import { GripVertical } from "lucide-react";
import type { PromptVariable } from "./PromptsPageView";

interface VariablesPanelProps {
    variables: PromptVariable[];
    onVariableClick?: (variableName: string) => void;
}

export function VariablesPanel({ variables, onVariableClick }: VariablesPanelProps) {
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
        <div className="w-56 h-full bg-teams/80 backdrop-blur-sm border-r border-teams-divider flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-teams-divider bg-gradient-to-r from-teams-hover/30 to-transparent">
                <h2 className="text-sm font-bold text-foreground">Variables</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Click or drag to insert</p>
            </div>

            {/* Variables Content */}
            <div className="flex-1 overflow-y-auto p-3">
                <div className="rounded-xl border border-teams-divider/50 p-3 bg-teams-hover/20">
                    <div className="space-y-1">
                        {variables.length > 0 ? (
                            variables.map((variable) => (
                                <div
                                    key={variable.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, variable.name)}
                                    onClick={() => handleClick(variable.name)}
                                    className="group flex items-center gap-2 text-sm py-2 px-2.5 rounded-lg hover:bg-teams-hover cursor-pointer teams-transition border border-transparent hover:border-teams-divider/50 select-none"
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
        </div>
    );
}

export default VariablesPanel;
