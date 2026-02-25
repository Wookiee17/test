import { useState } from "react";
import { Search, ChevronDown, ChevronRight, FileText, Plus, Star, Trash2, Loader2 } from "lucide-react";
import { SyncLoader } from "react-spinners";
import { cn } from "@/lib/utils";
import type { PromptCategory, PromptTemplate } from "./PromptsPageView";

interface PromptCategorySidebarProps {
    categories: PromptCategory[];
    selectedPromptId: string | null;
    searchValue: string;
    onSearchChange: (value: string) => void;
    onSelectPrompt: (prompt: PromptTemplate) => void;
    onAddPrompt: (categoryId: string) => void;
    onDeletePrompt?: (promptId: string) => void;
    onToggleFavourite?: (promptId: string, isFavourite: boolean) => void | Promise<void>;
    favouriteLoadingByPromptId?: Record<string, boolean>;
    isLoading?: boolean;
}

export function PromptCategorySidebar({
    categories,
    selectedPromptId,
    searchValue,
    onSearchChange,
    onSelectPrompt,
    onAddPrompt,
    onDeletePrompt,
    onToggleFavourite,
    favouriteLoadingByPromptId,
    isLoading,
}: PromptCategorySidebarProps) {
    const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
        new Set(categories.map((c) => c.id))
    );

    const toggleCategory = (categoryId: string) => {
        setExpandedCategories((prev) => {
            const next = new Set(prev);
            if (next.has(categoryId)) {
                next.delete(categoryId);
            } else {
                next.add(categoryId);
            }
            return next;
        });
    };

    // Filter prompts based on search
    const filteredCategories = categories.map((category) => ({
        ...category,
        prompts: category.prompts.filter(
            (prompt) =>
                prompt.name.toLowerCase().includes(searchValue.toLowerCase()) ||
                prompt.tags.some((tag) =>
                    tag.toLowerCase().includes(searchValue.toLowerCase())
                )
        ),
    }));

    const totalPrompts = categories.reduce((acc, cat) => acc + cat.prompts.length, 0);

    return (
        <div className="w-80 h-full bg-teams/95 backdrop-blur-sm border-r border-teams-divider flex flex-col shadow-lg">
            {/* Header */}
            <div className="p-5 border-b border-teams-divider bg-gradient-to-r from-teams-hover/30 to-transparent">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="font-bold text-foreground">Prompts</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">{totalPrompts} templates</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-teams-hover flex items-center justify-center">
                        <FileText className="w-5 h-5 text-foreground" />
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="px-4 py-3">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                        type="text"
                        placeholder="Search prompts..."
                        value={searchValue}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full h-10 pl-10 pr-4 rounded-xl bg-teams-hover/50 text-sm border border-teams-divider/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60"
                    />
                </div>
            </div>

            {/* Categories List */}
            <div className="flex-1 overflow-y-auto px-3 pb-4">
                {isLoading ? (
                    <div className="h-full w-full flex items-center justify-center">
                        <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                            <SyncLoader color="#4F46E5" size={8} margin={2} />
                            <span>Loading prompts...</span>
                        </div>
                    </div>
                ) : (
                    <div>
                        {filteredCategories.map((category) => {
                            const isExpanded = expandedCategories.has(category.id);

                            return (
                                <div key={category.id} className="mb-3">
                                    {/* Category Header */}
                                    <div className="flex items-center justify-between px-2 py-2.5 rounded-xl hover:bg-teams-hover/50 teams-transition group">
                                        <button
                                            onClick={() => toggleCategory(category.id)}
                                            className="flex items-center gap-2.5 flex-1 text-left"
                                        >
                                            {isExpanded ? (
                                                <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                            ) : (
                                                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                                            )}
                                            <span className="text-xs font-semibold text-foreground">
                                                {category.name}
                                            </span>
                                            <span className="text-xs text-muted-foreground bg-teams-hover px-2 py-0.5 rounded-full">
                                                {category.prompts.length}
                                            </span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onAddPrompt(category.id);
                                            }}
                                            className="w-7 h-7 rounded-lg flex items-center justify-center bg-teams-hover/60 hover:bg-teams-hover teams-transition"
                                            aria-label={`Add prompt to ${category.name}`}
                                            title="Create prompt in this category"
                                        >
                                            <Plus className="w-4 h-4 text-foreground" />
                                        </button>
                                    </div>

                                    {/* Prompts in Category */}
                                    {isExpanded && (
                                        <div className="ml-3 mt-1 space-y-1">
                                            {category.prompts.length > 0 ? (
                                                category.prompts.map((prompt) => (
                                                    <div
                                                        key={prompt.id}
                                                        className={cn(
                                                            "group flex items-center justify-between px-3 py-2.5 rounded-xl text-sm teams-transition border cursor-pointer",
                                                            selectedPromptId === prompt.id
                                                                ? "bg-teams-hover border-teams-divider/50 shadow-sm"
                                                                : "hover:bg-teams-hover/70 border-transparent hover:border-teams-divider/50"
                                                        )}
                                                    >
                                                        <div
                                                            className="flex-1 min-w-0"
                                                            onClick={() => onSelectPrompt(prompt)}
                                                        >
                                                            <div className={cn(
                                                                "font-medium truncate",
                                                                "text-foreground"
                                                            )}>
                                                                {prompt.name}
                                                            </div>
                                                            {prompt.isAccessibleOrgWide && (
                                                                <div className="mt-1">
                                                                    <span className="inline-flex items-center rounded-full bg-teams-hover px-2 py-0.5 text-[11px] font-medium text-foreground">
                                                                        Org-wide
                                                                    </span>
                                                                </div>
                                                            )}
                                                            {prompt.tags.length > 0 && (
                                                                <div className="flex flex-wrap gap-1 mt-1">
                                                                    {prompt.tags.slice(0, 3).map((tag, index) => (
                                                                        <span
                                                                            key={index}
                                                                            className={cn(
                                                                                "text-xs px-2 py-0.5 rounded-full truncate max-w-[80px]",
                                                                                "bg-teams-hover text-muted-foreground"
                                                                            )}
                                                                        >
                                                                            {tag}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                        {onToggleFavourite && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onToggleFavourite(prompt.id, !prompt.isFavourite);
                                                                }}
                                                                disabled={!!favouriteLoadingByPromptId?.[prompt.id]}
                                                                className={cn(
                                                                    "w-6 h-6 rounded flex items-center justify-center shrink-0 ml-2 teams-transition",
                                                                    "opacity-0 group-hover:opacity-100 hover:bg-teams-hover",
                                                                    selectedPromptId === prompt.id ? "text-white" : "text-foreground",
                                                                    favouriteLoadingByPromptId?.[prompt.id] ? "opacity-50 cursor-not-allowed" : ""
                                                                )}
                                                                title={prompt.isFavourite ? "Remove from favourites" : "Add to favourites"}
                                                                aria-label={prompt.isFavourite ? `Remove ${prompt.name} from favourites` : `Add ${prompt.name} to favourites`}
                                                            >
                                                                {favouriteLoadingByPromptId?.[prompt.id] ? (
                                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                                ) : (
                                                                    <Star
                                                                        className={cn(
                                                                            "w-3.5 h-3.5",
                                                                            prompt.isFavourite
                                                                                ? "fill-yellow-400 text-yellow-400"
                                                                                : "text-teams-foreground-muted"
                                                                        )}
                                                                    />
                                                                )}
                                                            </button>
                                                        )}
                                                        {onDeletePrompt && prompt.canDelete && (
                                                            <button
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    onDeletePrompt(prompt.id);
                                                                }}
                                                                className={cn(
                                                                    "w-6 h-6 rounded flex items-center justify-center shrink-0 ml-2 teams-transition",
                                                                    "opacity-0 group-hover:opacity-100 hover:bg-red-500/20"
                                                                )}
                                                                title="Delete"
                                                                aria-label={`Delete ${prompt.name}`}
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5 text-foreground" />
                                                            </button>
                                                        )}
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="px-3 py-3 text-xs text-muted-foreground italic bg-teams-hover/30 rounded-lg">
                                                    No prompts yet
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {filteredCategories.every(c => c.prompts.length === 0) && searchValue && (
                            <div className="text-center py-8 text-muted-foreground">
                                <p className="text-xs">No prompts match "{searchValue}"</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default PromptCategorySidebar;

