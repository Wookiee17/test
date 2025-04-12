import { useState } from "react";
import { Pencil, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { Prompt, LLMModel } from "@/types";

type PromptDetailProps = {
  prompt: Prompt;
  llmModels: LLMModel[];
  onEdit: () => void;
  isLoading?: boolean;
};

export default function PromptDetail({ prompt, llmModels, onEdit, isLoading = false }: PromptDetailProps) {
  // Find the LLM model that matches the prompt's llmId
  const llmModel = llmModels.find(model => model.id === prompt.llmId);

  return (
    <div className="p-6 bg-teams">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">{prompt.name}</h1>
        <button
          onClick={onEdit}
          className="px-4 py-2 rounded-md bg-teams-hover text-sm font-medium teams-transition flex items-center gap-2"
          disabled={isLoading}
        >
          <Pencil className="w-4 h-4" />
          Edit
        </button>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-medium text-muted-foreground mb-1">Version</h2>
            <p className="text-base">{prompt.version}</p>
          </div>
          <div>
            <h2 className="text-sm font-medium text-muted-foreground mb-1">LLM Model</h2>
            <p className="text-base">{llmModel ? `${llmModel.name} (${llmModel.provider})` : prompt.llmId}</p>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-1">Created</h2>
          <p className="text-base">{format(new Date(prompt.createdDate), "MMMM d, yyyy 'at' h:mm a")}</p>
        </div>

        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-1">Last Modified</h2>
          <p className="text-base">{format(new Date(prompt.modifiedDate), "MMMM d, yyyy 'at' h:mm a")}</p>
        </div>

        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-2">Prompt Template</h2>
          <div className="bg-teams-hover/50 rounded-md p-4 whitespace-pre-wrap font-mono text-sm">
            {prompt.template || "No template provided"}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-medium text-muted-foreground mb-2">Variables</h2>
          {prompt.variables && prompt.variables.length > 0 ? (
            <div className="bg-teams-hover/50 rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-teams-hover">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium">Name</th>
                    <th className="px-4 py-2 text-left font-medium">Description</th>
                    <th className="px-4 py-2 text-left font-medium">Default Value</th>
                    <th className="px-4 py-2 text-left font-medium">Required</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-teams-border">
                  {prompt.variables.map((variable) => (
                    <tr key={variable.id}>
                      <td className="px-4 py-3">{variable.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{variable.description}</td>
                      <td className="px-4 py-3">{variable.defaultValue || "-"}</td>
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
