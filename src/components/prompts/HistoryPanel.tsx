import { History, Pencil, Plus, FileText, RotateCcw } from "lucide-react";
import type { PromptHistoryEntry } from "./PromptsPageView";

interface HistoryPanelProps {
    history: PromptHistoryEntry[];
    onHistorySelect?: (entry: PromptHistoryEntry) => void;
}

const getActionIcon = (action: string) => {
    if (action.includes('edit') || action.includes('update')) return <Pencil className="w-3 h-3" />;
    if (action.includes('create') || action.includes('add')) return <Plus className="w-3 h-3" />;
    if (action.includes('save')) return <FileText className="w-3 h-3" />;
    return <FileText className="w-3 h-3" />;
};

const getActionColor = (action: string) => {
    if (action.includes('edit') || action.includes('update')) return 'text-amber-500 bg-amber-500/10';
    if (action.includes('create') || action.includes('add')) return 'text-green-500 bg-green-500/10';
    if (action.includes('save')) return 'text-blue-500 bg-blue-500/10';
    return 'text-blue-500 bg-blue-500/10';
};

export function HistoryPanel({ history, onHistorySelect }: HistoryPanelProps) {
    return (
        <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-teams-divider shrink-0 bg-gradient-to-r from-teams-hover/30 to-transparent">
                <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-foreground" />
                    <h2 className="text-sm font-bold text-foreground">History</h2>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">Click to restore</p>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto p-3">
                <div className="space-y-2">
                    {history.length > 0 ? (
                        history.map((entry, index) => (
                            <div
                                key={index}
                                onClick={() => onHistorySelect?.(entry)}
                                className="group px-3 py-3 rounded-xl hover:bg-teams-hover/50 teams-transition border border-transparent hover:border-teams-divider/50 cursor-pointer"
                            >
                                <div className="flex items-start gap-2.5">
                                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${getActionColor(entry.action)}`}>
                                        {getActionIcon(entry.action)}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <div className="text-sm text-foreground">
                                                <span className="font-semibold">{entry.author}</span>
                                                <span className="text-muted-foreground"> {entry.action}</span>
                                            </div>
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                <RotateCcw className="w-3.5 h-3.5 text-muted-foreground" />
                                            </div>
                                        </div>
                                        {entry.note && (
                                            <div className="mt-1 text-xs text-muted-foreground bg-teams-hover/50 px-2 py-1 rounded-md inline-block">
                                                "{entry.note}"
                                            </div>
                                        )}
                                        <div className="text-xs text-muted-foreground mt-1">
                                            {entry.displayTimestamp || entry.timestamp}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="px-3 py-4 text-xs text-muted-foreground text-center italic bg-teams-hover/30 rounded-xl">
                            No history yet
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default HistoryPanel;
