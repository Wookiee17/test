import { useState } from "react";
import { Pencil, Loader2, Star, ChevronDown, ChevronRight } from "lucide-react";
import { format } from "date-fns";
import { Prompt, LLMModel } from "@/types";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

type PromptDetailProps = {
  prompt: Prompt;
  llmModels: LLMModel[];
  actions?: { id: number | string; name: string }[];
  onEdit: () => void;
  isLoading?: boolean;
  onToggleFavourite?: (promptId: string, isFavourite: boolean) => void | Promise<void>;
  isFavouriteLoading?: boolean;
};

export default function PromptDetail({
  prompt,
  llmModels,
  actions = [],
  onEdit,
  isLoading = false,
  onToggleFavourite,
  isFavouriteLoading = false,
}: PromptDetailProps) {
  const [isVersionOpen, setIsVersionOpen] = useState(false);
  // Find the LLM model that matches the prompt's llmId
  const llmModel = llmModels.find(model => model.id === prompt.llmId);

  // Find the action that matches the prompt's actionId
  const action = actions.find(action => action.id.toString() === prompt.actionId);

  return (
    <div className="p-6 bg-teams overflow-x-hidden">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{prompt.name}</h1>
        <div className="flex items-center gap-2">
          {onToggleFavourite && (
            <button
              onClick={() => onToggleFavourite(prompt.id, !prompt.isFavourite)}
              disabled={isLoading || isFavouriteLoading}
              className="w-9 h-9 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label={prompt.isFavourite ? `Remove ${prompt.name} from favourites` : `Add ${prompt.name} to favourites`}
            >
              {isFavouriteLoading ? (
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
          <button
            onClick={onEdit}
            className="px-4 py-2 rounded-md bg-teams-hover text-sm font-medium teams-transition flex items-center gap-2"
            disabled={isLoading}
          >
            <Pencil className="w-4 h-4" />
            Edit
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <Collapsible open={isVersionOpen} onOpenChange={setIsVersionOpen}>
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium text-muted-foreground mb-1">Version</h2>
                <CollapsibleTrigger asChild>
                  <button
                    type="button"
                    className="w-7 h-7 rounded-md flex items-center justify-center bg-teams-hover teams-transition hover:bg-teams-icon-hover"
                    aria-label={isVersionOpen ? "Collapse version" : "Expand version"}
                  >
                    {isVersionOpen ? (
                      <ChevronDown className="w-4 h-4 text-foreground" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-foreground" />
                    )}
                  </button>
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent>
                <p className="text-base">{prompt.version || 'N/A'}</p>
              </CollapsibleContent>
            </Collapsible>
          </div>
          <div>
            <h2 className="text-sm font-medium text-muted-foreground mb-1">LLM Model</h2>
            <p className="text-base">{llmModel ? `${llmModel.name} - ${llmModel.description}` : prompt.llmId || 'N/A'}</p>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-1">Associated Action</h2>
          <p className="text-base">{action ? action.name : (prompt.actionId ? `Action ID: ${prompt.actionId}` : 'None')}</p>
        </div>

        {/* Created and Modified dates removed as requested */}

        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-2">Prompt Template</h2>
          <div className="bg-teams-hover/50 rounded-md p-4 whitespace-pre-wrap font-mono text-sm overflow-x-auto max-h-96">
            {prompt.template || "No template provided"}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-2">Variables</h2>
          {prompt.variables && prompt.variables.length > 0 ? (
            <div className="bg-teams-hover/50 rounded-md overflow-x-auto">
              <table className="w-full text-sm table-fixed">
                <thead className="bg-teams-hover">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium w-1/4">Name</th>
                    <th className="px-4 py-2 text-left font-medium w-1/3">Description</th>
                    <th className="px-4 py-2 text-left font-medium w-1/4">Default Value</th>
                    <th className="px-4 py-2 text-left font-medium w-1/6">Required</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teams-border">
                  {prompt.variables.map((variable) => (
                    <tr key={variable.id}>
                      <td className="px-4 py-3 truncate">{variable.name}</td>
                      <td className="px-4 py-3 text-muted-foreground truncate">{variable.description}</td>
                      <td className="px-4 py-3 truncate">{variable.defaultValue || "-"}</td>
                      <td className="px-4 py-3">{variable.required ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-teams-hover/50 rounded-md p-4 text-muted-foreground">
              No variables defined
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
