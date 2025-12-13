import { useState } from "react";
import { X, Save, Loader2 } from "lucide-react";

interface CreatePromptFormProps {
  categoryName: string;
  onSave: (data: { name: string; description: string; promptText: string; tags: string }) => void;
  onCancel: () => void;
  isSaving?: boolean;
}

export function CreatePromptForm({
  categoryName,
  onSave,
  onCancel,
  isSaving = false,
}: CreatePromptFormProps) {
  const [name, setName] = useState("New Prompt");
  const [description, setDescription] = useState("");
  const [promptText, setPromptText] = useState("");
  const [tags, setTags] = useState(categoryName);

  const handleSubmit = () => {
    if (!name.trim()) return;
    onSave({ name, description, promptText, tags });
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 border-r border-teams-divider bg-teams/50">
      {/* Header */}
      <div className="p-6 border-b border-teams-divider bg-gradient-to-r from-primary/5 to-transparent">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">Create New Prompt</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Add a new prompt to {categoryName}
            </p>
          </div>
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-teams-hover teams-transition disabled:opacity-50"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {/* Name Field */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter prompt name"
            disabled={isSaving}
            className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
          />
        </div>

        {/* Description Field */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Description
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter a brief description (optional)"
            disabled={isSaving}
            className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
          />
        </div>

        {/* Tags Field */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Tags
          </label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Enter tags (comma separated)"
            disabled={isSaving}
            className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
          />
          <p className="text-xs text-muted-foreground mt-1">Separate multiple tags with commas</p>
        </div>

        {/* Prompt Text Field */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-foreground mb-2">
            Prompt Text
          </label>
          <textarea
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Enter your prompt template here...&#10;&#10;Use {{variable_name}} for dynamic content"
            disabled={isSaving}
            className="w-full h-64 resize-none rounded-xl border border-teams-divider bg-teams p-4 text-sm text-foreground leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Tip: Use {"{{variable_name}}"} syntax for dynamic placeholders
          </p>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-teams-divider bg-gradient-to-r from-teams via-teams to-teams-hover/30">
        <div className="flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            disabled={isSaving}
            className="px-5 py-2.5 text-sm font-medium rounded-xl border border-teams-divider bg-teams hover:bg-teams-hover teams-transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isSaving || !name.trim()}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-gradient-to-r from-primary to-primary/80 text-white hover:from-primary/90 hover:to-primary/70 teams-transition shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Create Prompt
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CreatePromptForm;
