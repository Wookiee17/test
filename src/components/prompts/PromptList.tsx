import { useState } from "react";
import { Search, Plus, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Prompt } from "@/types";

interface PromptListProps {
  prompts: Prompt[];
  selectedPromptId?: string | null;
  onSelectPrompt: (id: string) => void;
  onAddPrompt: () => void;
  onEditPrompt?: (id: string) => void;
  onDeletePrompt?: (id: string) => void;
  className?: string;
}

export function PromptList({
  prompts,
  selectedPromptId,
  onSelectPrompt,
  onAddPrompt,
  onEditPrompt,
  onDeletePrompt,
  className,
}: PromptListProps) {
  const [searchValue, setSearchValue] = useState("");

  const filteredPrompts = prompts.filter(prompt =>
    prompt.name.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className={cn("w-72 flex flex-col h-full border-r border-teams-divider bg-teams", className)}>
      <div className="p-4 flex justify-between items-center border-b border-teams-divider">
        <h2 className="text-xl font-semibold">Prompts</h2>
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
          <div className="p-4 text-center text-muted-foreground">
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
                    <div className="flex items-center justify-between">
                      <h3 className="font-medium text-foreground truncate">
                        {prompt.name}
                      </h3>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 teams-transition">
                        {onEditPrompt && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditPrompt(prompt.id);
                            }}
                            className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                            aria-label={`Edit ${prompt.name}`}
                          >
                            <Pencil className="w-3.5 h-3.5 text-foreground" />
                          </button>
                        )}
                        {onDeletePrompt && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm(`Are you sure you want to delete "${prompt.name}"?`)) {
                                onDeletePrompt(prompt.id);
                              }
                            }}
                            className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-red-500/20"
                            aria-label={`Delete ${prompt.name}`}
                          >
                            <Trash2 className="w-3.5 h-3.5 text-foreground" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 truncate">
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
