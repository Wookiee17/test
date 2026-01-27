import { useState } from "react";
import { Search, Plus, Pencil, Trash2, Star, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Prompt } from "@/types";

interface PromptListProps {
  prompts: Prompt[];
  selectedPromptId?: string | null;
  onSelectPrompt: (id: string) => void;
  onAddPrompt: () => void;
  onEditPrompt?: (id: string) => void;
  onDeletePrompt?: (id: string) => void;
  onToggleFavourite?: (promptId: string, isFavourite: boolean) => void | Promise<void>;
  favouriteLoadingByPromptId?: Record<string, boolean>;
  className?: string;
}

export function PromptList({
  prompts,
  selectedPromptId,
  onSelectPrompt,
  onAddPrompt,
  onEditPrompt,
  onDeletePrompt,
  onToggleFavourite,
  favouriteLoadingByPromptId,
  className,
}: PromptListProps) {
  const [searchValue, setSearchValue] = useState("");

  const filteredPrompts = prompts
    .filter((prompt) => prompt.name.toLowerCase().includes(searchValue.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));

  return (
    <div className={cn("w-80 min-w-[320px] flex-shrink-0 flex flex-col h-full border-r border-teams-divider bg-teams", className)}>
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-xs font-semibold">Prompts</h2>
        <button
          onClick={() => {
            onAddPrompt();
          }}
          className="w-8 h-8 flex items-center justify-center rounded-md bg-teams-hover text-foreground hover:bg-teams-hover/80 teams-transition"
          aria-label="Add prompt"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 py-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search prompts..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredPrompts.length === 0 ? (
          <div className="px-4 py-3 text-sm text-muted-foreground">
            {searchValue ? "No prompts found" : "No prompts available"}
          </div>
        ) : (
          <div className="divide-y divide-teams-border">
            {filteredPrompts.map((prompt) => (
              <button
                key={prompt.id}
                className={`w-full text-left p-4 hover:bg-teams-hover teams-transition group ${
                  selectedPromptId === prompt.id ? "bg-teams-hover" : ""
                }`}
                onClick={() => onSelectPrompt(prompt.id)}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-medium truncate">
                        {prompt.name}
                      </h3>
                      <div className="flex gap-2">
                        {onToggleFavourite && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFavourite(prompt.id, !prompt.isFavourite);
                            }}
                            disabled={!!favouriteLoadingByPromptId?.[prompt.id]}
                            className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover disabled:opacity-50 disabled:cursor-not-allowed"
                            aria-label={prompt.isFavourite ? `Remove ${prompt.name} from favourites` : `Add ${prompt.name} to favourites`}
                          >
                            {favouriteLoadingByPromptId?.[prompt.id] ? (
                              <Loader2 className="w-4 h-4 animate-spin text-foreground" />
                            ) : (
                              <Star
                                className={cn(
                                  "w-4 h-4",
                                  prompt.isFavourite ? "fill-yellow-400 text-yellow-400" : "text-teams-foreground-muted"
                                )}
                              />
                            )}
                          </button>
                        )}
                        {onEditPrompt && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditPrompt(prompt.id);
                            }}
                            className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                            aria-label={`Edit ${prompt.name}`}
                          >
                            <Pencil className="w-4 h-4 text-foreground" />
                          </button>
                        )}
                        {onDeletePrompt && prompt.canDelete && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeletePrompt(prompt.id);
                            }}
                            className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-red-500"
                            aria-label={`Delete ${prompt.name}`}
                          >
                            <Trash2 className="w-4 h-4 text-foreground" />
                          </button>
                        )}
                      </div>
                    </div>
                    {prompt.isAccessibleOrgWide && (
                      <div className="mt-2">
                        <span className="inline-flex items-center rounded-full bg-teams-hover px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                          Org-wide
                        </span>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground truncate mt-1">
                      {prompt.version ? `Version: ${prompt.version}` : 'No version'}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

