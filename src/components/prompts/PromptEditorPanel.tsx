import { forwardRef, useState } from "react";
import type { DragEvent } from "react";
import { Eye, Save, Star, Globe, Loader2 } from "lucide-react";
import type { PromptTemplate } from "./PromptsPageView";

interface PromptEditorPanelProps {
    content: string;
    onChange: (content: string) => void;
    onSave: () => void;
    onPreview: () => void;
    onMakeDefault: () => void;
    isMakeDefaultDisabled?: boolean;
    onMakeAccessible: () => void;
    selectedPrompt: PromptTemplate | null;
    onVariableDrop?: (variableName: string, cursorPosition: number) => void;
    isSaving?: boolean;
    onToggleFavourite?: (promptId: string, isFavourite: boolean) => void | Promise<void>;
    isFavouriteLoading?: boolean;
}

export const PromptEditorPanel = forwardRef<HTMLTextAreaElement, PromptEditorPanelProps>(({
    content,
    onChange,
    onSave,
    onPreview,
    onMakeDefault,
    isMakeDefaultDisabled = false,
    onMakeAccessible,
    selectedPrompt,
    onVariableDrop,
    isSaving = false,
    onToggleFavourite,
    isFavouriteLoading = false,
}, ref) => {
    const [isDragOver, setIsDragOver] = useState(false);

    const lowerPromptTypeName = (selectedPrompt?.promptTypeName || "").toLowerCase();
    const isPreviewDisabledByPromptType =
        lowerPromptTypeName === "territory management" ||
        lowerPromptTypeName === "deal health";

    const handleDragOver = (e: DragEvent<HTMLTextAreaElement>) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = () => {
        setIsDragOver(false);
    };

    const handleDrop = (e: DragEvent<HTMLTextAreaElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);

        const variableName = e.dataTransfer.getData("text/plain");
        if (variableName && onVariableDrop) {
            const textarea = e.currentTarget;
            const cursorPosition = textarea.selectionStart || content.length;
            onVariableDrop(variableName, cursorPosition);
        }
    };

    return (
        <div className="flex-1 flex flex-col min-w-0 border-r border-teams-divider bg-teams/50">
            {/* Editor Area */}
            <div className="flex-1 p-6 overflow-hidden">
                {selectedPrompt ? (
                    <div className="h-full flex flex-col">
                        {/* Prompt Title Header */}
                        <div className="mb-4 flex items-center justify-between">
                            <div>
                                <h3 className="text-xs font-semibold text-foreground">
                                    {selectedPrompt.name}
                                </h3>
                                {!!selectedPrompt.description?.trim() && (
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {selectedPrompt.description}
                                    </p>
                                )}
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    Click to edit â€¢ Drag variables here â€¢ Use {"{{variable}}"} syntax
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {selectedPrompt.tags.slice(0, 3).map((tag, i) => (
                                    <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-teams-hover text-foreground font-medium">
                                        {tag}
                                    </span>
                                ))}
                                {onToggleFavourite && (
                                    <button
                                        type="button"
                                        onClick={() => onToggleFavourite(selectedPrompt.id, !selectedPrompt.isFavourite)}
                                        disabled={isSaving || isFavouriteLoading}
                                        className="w-9 h-9 rounded-xl flex items-center justify-center bg-teams-hover hover:bg-teams-hover/80 teams-transition disabled:opacity-40 disabled:cursor-not-allowed"
                                        aria-label={selectedPrompt.isFavourite ? `Remove ${selectedPrompt.name} from favourites` : `Add ${selectedPrompt.name} to favourites`}
                                        title={selectedPrompt.isFavourite ? "Remove from favourites" : "Add to favourites"}
                                    >
                                        {isFavouriteLoading ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Star
                                                className={
                                                    selectedPrompt.isFavourite
                                                        ? "w-4 h-4 fill-yellow-400 text-yellow-400"
                                                        : "w-4 h-4 text-teams-foreground-muted"
                                                }
                                            />
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Text Editor */}
                        <div className="flex-1 relative">
                            <div className="prompt-editor-animated-border h-full">
                                <textarea
                                    ref={ref}
                                    value={content}
                                    onChange={(e) => onChange(e.target.value)}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                    placeholder="Enter your prompt template here..."
                                    className={`relative z-10 w-full h-full resize-none rounded-2xl border-0 p-5 text-sm text-foreground leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-0 focus:ring-offset-transparent transition-all shadow-inner ${isDragOver
                                        ? "bg-teams-hover ring-2 ring-primary/30"
                                        : "bg-teams"
                                    }`}
                                    style={{ minHeight: "300px" }}
                                />
                            </div>

                            {/* Drag indicator */}
                            {isDragOver && (
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="bg-teams-icon-hover text-white px-4 py-2 rounded-xl shadow-lg">
                                        Drop variable here
                                    </div>
                                </div>
                            )}

                            {/* Character count */}
                            <div className="absolute bottom-4 right-4 text-xs text-muted-foreground bg-teams/80 px-2 py-1 rounded-md">
                                {content.length} characters
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex items-center justify-center">
                        <div className="text-center max-w-md">
                            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-teams-hover flex items-center justify-center shadow-lg">
                                <span className="text-4xl">ðŸ“</span>
                            </div>
                            <h3 className="text-xs font-semibold text-foreground mb-2">
                                Select a Prompt
                            </h3>
                            <p className="text-xs text-muted-foreground">
                                Choose a prompt template from the sidebar to start editing, or create a new one
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            <div className="p-4 border-t border-teams-divider bg-gradient-to-r from-teams via-teams to-teams-hover/30">
                <div className="flex flex-col items-center gap-3">
                    {/* First row: Preview, Save, Make Default */}
                    <div className="flex items-center justify-center gap-3">
                        <button
                            onClick={onPreview}
                            disabled={!selectedPrompt || isSaving || isPreviewDisabledByPromptType}
                            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border border-teams-divider bg-teams hover:bg-teams-hover teams-transition disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                            title={
                                isPreviewDisabledByPromptType
                                    ? "Preview is not available for this prompt type"
                                    : undefined
                            }
                        >
                            <Eye className="w-4 h-4" />
                            Preview
                        </button>
                        <button
                            onClick={onSave}
                            disabled={!selectedPrompt || isSaving}
                            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border border-teams-divider bg-teams hover:bg-teams-hover teams-transition disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                        >
                            {isSaving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <Save className="w-4 h-4" />
                            )}
                            Save
                        </button>
                        <button
                            onClick={onMakeDefault}
                            disabled={!selectedPrompt || isSaving || isMakeDefaultDisabled}
                            className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border border-teams-divider bg-teams hover:bg-teams-hover teams-transition disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                        >
                            Make Default
                        </button>
                    </div>

                    {/* Second row: Make accessible orgwide */}
                    <button
                        onClick={onMakeAccessible}
                        disabled={!selectedPrompt || isSaving}
                        className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 teams-transition disabled:opacity-40 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                        title={
                            selectedPrompt?.isAccessibleOrgWide
                                ? "Undo org-wide access"
                                : "Make accessible org-wide"
                        }
                    >
                        <Globe className="w-4 h-4" />
                        {selectedPrompt?.isAccessibleOrgWide ? "Undo org-wide access" : "Make it accessible orgwide"}
                    </button>
                </div>
            </div>
        </div>
    );
});

PromptEditorPanel.displayName = "PromptEditorPanel";

export default PromptEditorPanel;

