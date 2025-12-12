import { cn } from "@/lib/utils";
import { GitBranch, Check } from "lucide-react";
import type { PromptVersion } from "./PromptsPageView";

interface VersionsPanelProps {
    versions: PromptVersion[];
    selectedVersion: string | null;
    onVersionSelect?: (version: PromptVersion) => void;
}

export function VersionsPanel({ versions, selectedVersion, onVersionSelect }: VersionsPanelProps) {
    return (
        <div className="flex-1 flex flex-col border-b border-teams-divider overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-teams-divider shrink-0 bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-center gap-2">
                    <GitBranch className="w-4 h-4 text-primary" />
                    <h2 className="text-sm font-bold text-foreground">Versions</h2>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">Click to load version</p>
            </div>

            {/* Versions List */}
            <div className="flex-1 overflow-y-auto p-3">
                <div className="space-y-2">
                    {versions.length > 0 ? (
                        versions.map((version) => (
                            <div
                                key={version.version}
                                onClick={() => onVersionSelect?.(version)}
                                className={cn(
                                    "px-3 py-3 rounded-xl cursor-pointer teams-transition border",
                                    selectedVersion === version.version
                                        ? "bg-primary/10 border-primary/30 shadow-sm ring-2 ring-primary/20"
                                        : version.isLive
                                            ? "bg-primary/5 border-primary/20 hover:bg-primary/10"
                                            : "border-transparent hover:border-teams-divider/50 hover:bg-teams-hover/50"
                                )}
                            >
                                <div className="flex items-center justify-between mb-1">
                                    <div className="flex items-center gap-2">
                                        <span className={cn(
                                            "text-sm font-bold",
                                            selectedVersion === version.version || version.isLive ? "text-primary" : "text-foreground"
                                        )}>
                                            v{version.version}
                                        </span>
                                        {version.isLive && (
                                            <span className="flex items-center gap-1 text-xs bg-primary text-white px-2 py-0.5 rounded-full font-medium">
                                                <Check className="w-3 h-3" />
                                                Live
                                            </span>
                                        )}
                                    </div>
                                    {selectedVersion === version.version && !version.isLive && (
                                        <span className="text-xs bg-amber-500/20 text-amber-600 px-2 py-0.5 rounded-full font-medium">
                                            Viewing
                                        </span>
                                    )}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <span className="font-medium">{version.author}</span>
                                    <span>•</span>
                                    <span>{version.timestamp}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="px-3 py-4 text-xs text-muted-foreground text-center italic bg-teams-hover/30 rounded-xl">
                            No versions yet
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default VersionsPanel;
