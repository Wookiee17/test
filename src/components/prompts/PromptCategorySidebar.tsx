import { useState } from "react";
import { Search, Plus, ChevronDown, ChevronRight, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PromptCategory, PromptTemplate } from "./PromptsPageView";

interface PromptCategorySidebarProps {
    categories: PromptCategory[];
    selectedPromptId: string | null;
    searchValue: string;
    onSearchChange: (value: string) => void;
    onSelectPrompt: (prompt: PromptTemplate) => void;
    onAddPrompt: (categoryId: string) => void;
}

export function PromptCategorySidebar({
    categories,
    selectedPromptId,
    searchValue,
    onSearchChange,
    onSelectPrompt,
    onAddPrompt,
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
            <div className="p-5 border-b border-teams-divider bg-gradient-to-r from-primary/5 to-transparent">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-foreground">Prompts</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">{totalPrompts} templates</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-primary" />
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
                        className="w-full h-10 pl-10 pr-4 rounded-xl bg-teams-hover/50 text-sm border border-teams-divider/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all placeholder:text-muted-foreground/60"
                    />
                </div>
            </div>

            {/* Categories List */}
            <div className="flex-1 overflow-y-auto px-3 pb-4">
                {filteredCategories.map((category) => {
                    const isExpanded = expandedCategories.has(category.id);
                    const categoryIcon = category.type === 'email' ? '📧' : category.type === 'research' ? '🔍' : '💬';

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
                                    <span className="text-lg">{categoryIcon}</span>
                                    <span className="text-sm font-semibold text-foreground">
                                        {category.name}
                                    </span>
                                    <span className="text-xs text-muted-foreground bg-teams-hover px-2 py-0.5 rounded-full">
                                        {category.prompts.length}
                                    </span>
                                </button>
                                <button
                                    onClick={() => onAddPrompt(category.id)}
                                    className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-primary/10 teams-transition opacity-0 group-hover:opacity-100"
                                >
                                    <Plus className="w-4 h-4 text-primary" />
                                </button>
                            </div>

                            {/* Prompts in Category */}
                            {isExpanded && (
                                <div className="ml-3 mt-1 space-y-1">
                                    {category.prompts.length > 0 ? (
                                        category.prompts.map((prompt) => (
                                            <button
                                                key={prompt.id}
                                                onClick={() => onSelectPrompt(prompt)}
                                                className={cn(
                                                    "w-full text-left px-3 py-2.5 rounded-xl text-sm teams-transition border",
                                                    selectedPromptId === prompt.id
                                                        ? "bg-primary/10 border-primary/30 shadow-sm"
                                                        : "hover:bg-teams-hover/70 border-transparent hover:border-teams-divider/50"
                                                )}
                                            >
                                                <div className={cn(
                                                    "font-medium",
                                                    selectedPromptId === prompt.id ? "text-primary" : "text-foreground"
                                                )}>
                                                    {prompt.name}
                                                </div>
                                                {prompt.tags.length > 0 && (
                                                    <div className="flex flex-wrap gap-1 mt-1.5">
                                                        {prompt.tags.map((tag, index) => (
                                                            <span
                                                                key={index}
                                                                className={cn(
                                                                    "text-xs px-2 py-0.5 rounded-full",
                                                                    selectedPromptId === prompt.id
                                                                        ? "bg-primary/20 text-primary"
                                                                        : "bg-teams-hover text-muted-foreground"
                                                                )}
                                                            >
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </button>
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
            </div>
        </div>
    );
}

export default PromptCategorySidebar;
