import { useEffect, useRef, useState } from "react";
import { X, Save, Loader2 } from "lucide-react";

interface CreatePromptFormProps {
  categoryId: string;
  categoryName: string;
  variables?: Array<{ id: string; name: string; description?: string }>;
  onSave: (data: {
    name: string;
    description: string;
    promptText: string;
    tags: string;
    subject?: string;
    citations?: string;
    emailTypeId?: string;
    industryId?: string;
    industry?: string;
  }) => void;
  onCancel: () => void;
  isSaving?: boolean;
}

export function CreatePromptForm({
  categoryId,
  categoryName,
  variables = [],
  onSave,
  onCancel,
  isSaving = false,
}: CreatePromptFormProps) {
  const [name, setName] = useState("New Prompt");
  const [description, setDescription] = useState("");
  const [promptText, setPromptText] = useState("");
  const promptTextRef = useRef<HTMLTextAreaElement | null>(null);
  const [tags, setTags] = useState(categoryName);

  const EMAIL_TEMPLATES_PROMPT_TYPE_ID = "ab3f94db-9122-4288-b5ce-90b33f459945";
  const DM_TEMPLATES_PROMPT_TYPE_ID = "95cb9146-33d2-4be2-b233-916c12ae48df";

  const isEmailTemplates = categoryId === EMAIL_TEMPLATES_PROMPT_TYPE_ID;
  const isDmTemplates = categoryId === DM_TEMPLATES_PROMPT_TYPE_ID;

  const handleInsertVariable = (variableName: string) => {
    const token = `{{${variableName}}}`;
    const textarea = promptTextRef.current;
    if (!textarea) {
      setPromptText((prev) => prev + token);
      return;
    }

    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? textarea.value.length;
    const before = promptText.slice(0, start);
    const after = promptText.slice(end);
    const next = `${before}${token}${after}`;
    setPromptText(next);

    requestAnimationFrame(() => {
      const pos = start + token.length;
      textarea.focus();
      textarea.setSelectionRange(pos, pos);
    });
  };

  useEffect(() => {
    // Reset conditional fields when switching category
    // (no-op for now; left for potential future conditional fields)
  }, [categoryId]);

  const handleSubmit = () => {
    if (!name.trim()) return;

    onSave({
      name,
      description,
      promptText,
      tags,
      ...(isEmailTemplates ? {} : {}),
      ...(isDmTemplates ? {} : {}),
    });
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden border-r border-teams-divider bg-teams/50">
      {/* Header */}
      <div className="p-6 border-b border-teams-divider bg-gradient-to-r from-teams-hover/30 to-transparent">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xs font-bold text-foreground">Create New Prompt</h2>
            <p className="text-xs text-muted-foreground mt-1">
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
      <div className="flex-1 overflow-y-auto p-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left: Main form */}
          <div className="flex-1 space-y-5 min-w-0">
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
                className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
              />
            </div>

            {/* Description Field */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter a brief description (optional)"
                disabled={isSaving}
                className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
              />
            </div>

            {/* Tags Field */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Tags</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Enter tags (comma separated)"
                disabled={isSaving}
                className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
              />
              <p className="text-xs text-muted-foreground mt-1">Separate multiple tags with commas</p>
            </div>

            {/* Email Templates Fields (removed for Email generation prompts) */}
            {isEmailTemplates && null}

            {/* DM Templates Fields (Industry removed for DM generation prompts) */}
            {isDmTemplates && null}

            {/* Prompt Text Field */}
            <div className="flex-1">
              <label className="block text-sm font-medium text-foreground mb-2">Prompt Text</label>
              <textarea
                ref={promptTextRef}
                value={promptText}
                onChange={(e) => setPromptText(e.target.value)}
                placeholder="Enter your prompt template here...&#10;&#10;Use {{variable_name}} for dynamic content"
                disabled={isSaving}
                className="w-full h-64 resize-none rounded-xl border border-teams-divider bg-teams p-4 text-sm text-foreground leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
              />
              <p className="text-xs text-muted-foreground mt-1">Tip: Use {"{{variable_name}}"} syntax for dynamic placeholders</p>
            </div>
          </div>

          {/* Right: Variables panel */}
          <div className="w-full lg:w-80 xl:w-96 shrink-0">
            <div className="lg:sticky lg:top-6 space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium">Variables</label>
                <div className="rounded-md border border-teams-divider bg-teams p-3">
                  {(variables?.length ?? 0) === 0 ? (
                    <div className="text-xs text-muted-foreground">No variables available.</div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {(variables ?? []).map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleInsertVariable(v.name)}
                          disabled={isSaving}
                          className="px-2 py-1 rounded-full text-xs bg-teams-hover hover:bg-teams-icon-hover teams-transition disabled:opacity-50"
                          title={v.description || `Insert {{${v.name}}}`}
                        >
                          {`{{${v.name}}}`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <p className="font-medium">Tip:</p>
                <p>Click a variable to insert it at the current cursor position in the prompt text field.</p>
              </div>
            </div>
          </div>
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
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 teams-transition shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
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

