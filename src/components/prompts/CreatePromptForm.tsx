import { useEffect, useState } from "react";
import { X, Save, Loader2, Plus, Trash2 } from "lucide-react";
import { API_BASE_URL, GoLang_API_BASE_URL } from "@/lib/utils";

interface CreatePromptFormProps {
  categoryId: string;
  categoryName: string;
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
  onSave,
  onCancel,
  isSaving = false,
}: CreatePromptFormProps) {
  const [name, setName] = useState("New Prompt");
  const [description, setDescription] = useState("");
  const [promptText, setPromptText] = useState("");
  const [tags, setTags] = useState(categoryName);

  const EMAIL_TEMPLATES_PROMPT_TYPE_ID = "ab3f94db-9122-4288-b5ce-90b33f459945";
  const DM_TEMPLATES_PROMPT_TYPE_ID = "95cb9146-33d2-4be2-b233-916c12ae48df";

  const isEmailTemplates = categoryId === EMAIL_TEMPLATES_PROMPT_TYPE_ID;
  const isDmTemplates = categoryId === DM_TEMPLATES_PROMPT_TYPE_ID;

  const [subject, setSubject] = useState("");
  const [citations, setCitations] = useState<string[]>([]);
  const [citationInput, setCitationInput] = useState<string>("");

  type EmailTemplateType = { id: string; name: string; showSequence: number; isActive: boolean };
  const [emailTemplateTypes, setEmailTemplateTypes] = useState<EmailTemplateType[]>([]);
  const [selectedEmailTypeId, setSelectedEmailTypeId] = useState<string>("");
  const [isLoadingEmailTemplateTypes, setIsLoadingEmailTemplateTypes] = useState(false);

  type Industry = { code: string; title: string };
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [selectedIndustryCode, setSelectedIndustryCode] = useState<string>("");
  const [isLoadingIndustries, setIsLoadingIndustries] = useState(false);

  useEffect(() => {
    // Reset conditional fields when switching category
    setSubject("");
    setCitations([]);
    setCitationInput("");
    setSelectedEmailTypeId("");
    setSelectedIndustryCode("");
  }, [categoryId]);

  useEffect(() => {
    const fetchEmailTemplateTypes = async () => {
      if (!isEmailTemplates) return;

      setIsLoadingEmailTemplateTypes(true);
      try {
        const authToken = localStorage.getItem("authToken") || "";
        const response = await fetch(`${API_BASE_URL}/ETT2B3C4`, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch email template types: ${response.status}`);
        }

        const raw = await response.json();
        const items = (raw?.EmailTemplateTypes ?? raw?.emailTemplateTypes ?? raw?.data ?? []) as unknown[];
        const mapped: EmailTemplateType[] = Array.isArray(items)
          ? items
              .map((it) => {
                if (!it || typeof it !== "object") return null;
                const obj = it as Record<string, unknown>;
                const id = typeof obj.id === "string" ? obj.id : String(obj.Id ?? "");
                const name = typeof obj.name === "string" ? obj.name : String(obj.Name ?? "");
                if (!id || !name) return null;
                const showSequence =
                  typeof obj.showSequence === "number"
                    ? obj.showSequence
                    : parseInt(String(obj.ShowSequence ?? 0), 10) || 0;
                const isActive =
                  typeof obj.isActive === "boolean"
                    ? obj.isActive
                    : typeof obj.IsActive === "boolean"
                      ? (obj.IsActive as boolean)
                      : true;
                return { id, name, showSequence, isActive };
              })
              .filter((x): x is EmailTemplateType => !!x)
              .filter((x) => x.isActive !== false)
              .sort((a, b) => (a.showSequence ?? 0) - (b.showSequence ?? 0))
          : [];

        setEmailTemplateTypes(mapped);
      } catch (e) {
        console.error("Error fetching email template types:", e);
        setEmailTemplateTypes([]);
      } finally {
        setIsLoadingEmailTemplateTypes(false);
      }
    };

    fetchEmailTemplateTypes();
  }, [isEmailTemplates]);

  useEffect(() => {
    const fetchIndustries = async () => {
      if (!isDmTemplates) return;

      setIsLoadingIndustries(true);
      try {
        const authToken = localStorage.getItem("authToken") || "";
        const response = await fetch(`${GoLang_API_BASE_URL}/C3DDE147`, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch industries: ${response.status}`);
        }

        const raw = await response.json();
        const items = (raw?.data ?? raw?.Data ?? []) as unknown[];
        const mapped: Industry[] = Array.isArray(items)
          ? items
              .map((it) => {
                if (!it || typeof it !== "object") return null;
                const obj = it as Record<string, unknown>;
                const code = typeof obj.code === "string" ? obj.code : String(obj.Code ?? "");
                const title = typeof obj.title === "string" ? obj.title : String(obj.Title ?? "");
                if (!code || !title) return null;
                return { code, title };
              })
              .filter((x): x is Industry => !!x)
          : [];

        setIndustries(mapped);
      } catch (e) {
        console.error("Error fetching industries:", e);
        setIndustries([]);
      } finally {
        setIsLoadingIndustries(false);
      }
    };

    fetchIndustries();
  }, [isDmTemplates]);

  const handleSubmit = () => {
    if (!name.trim()) return;

    const citationsValue = citations.map((c) => c.trim()).filter(Boolean).join(",");

    const selectedIndustry = industries.find((i) => i.code === selectedIndustryCode) || null;

    onSave({
      name,
      description,
      promptText,
      tags,
      ...(isEmailTemplates
        ? {
            subject: subject.trim() || undefined,
            citations: citationsValue.length > 0 ? citationsValue : undefined,
            emailTypeId: selectedEmailTypeId || undefined,
          }
        : {}),
      ...(isDmTemplates
        ? {
            industryId: selectedIndustry?.code || undefined,
            industry: selectedIndustry?.title || undefined,
          }
        : {}),
    });
  };

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden border-r border-teams-divider bg-teams/50">
      {/* Header */}
      <div className="p-6 border-b border-teams-divider bg-gradient-to-r from-teams-hover/30 to-transparent">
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
            className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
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
            className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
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
            className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
          />
          <p className="text-xs text-muted-foreground mt-1">Separate multiple tags with commas</p>
        </div>

        {/* Email Templates Fields */}
        {isEmailTemplates && (
          <>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email Template Type
              </label>
              <select
                value={selectedEmailTypeId}
                onChange={(e) => setSelectedEmailTypeId(e.target.value)}
                disabled={isSaving || isLoadingEmailTemplateTypes}
                className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all disabled:opacity-50"
              >
                <option value="">
                  {isLoadingEmailTemplateTypes ? "Loading types..." : "Select email template type"}
                </option>
                {emailTemplateTypes.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter email subject"
                disabled={isSaving}
                className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Citations
              </label>
              <div className="flex gap-2 min-w-0">
                <input
                  type="url"
                  value={citationInput}
                  onChange={(e) => setCitationInput(e.target.value)}
                  placeholder="https://example.com/source"
                  disabled={isSaving}
                  className="flex-1 min-w-0 h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = citationInput.trim();
                    if (!next) return;
                    setCitations((prev) => [...prev, next]);
                    setCitationInput("");
                  }}
                  disabled={isSaving || !citationInput.trim()}
                  className="w-11 h-11 rounded-xl bg-teams-hover hover:bg-teams-hover/80 teams-transition flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Add citation"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {citations.length > 0 && (
                <div className="mt-3 space-y-2">
                  {citations.map((c, idx) => (
                    <div key={`${c}-${idx}`} className="flex items-center gap-2 min-w-0">
                      <div className="flex-1 min-w-0 text-sm text-foreground break-all rounded-lg border border-teams-divider bg-teams px-3 py-2 overflow-hidden">
                        {c}
                      </div>
                      <button
                        type="button"
                        onClick={() => setCitations((prev) => prev.filter((_, i) => i !== idx))}
                        disabled={isSaving}
                        className="w-9 h-9 rounded-lg flex items-center justify-center bg-teams-hover hover:bg-red-500/10 text-red-500 teams-transition disabled:opacity-50"
                        aria-label="Remove citation"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* DM Templates Fields */}
        {isDmTemplates && (
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Industry
            </label>
            <select
              value={selectedIndustryCode}
              onChange={(e) => setSelectedIndustryCode(e.target.value)}
              disabled={isSaving || isLoadingIndustries}
              className="w-full h-11 px-4 rounded-xl border border-teams-divider bg-teams text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all disabled:opacity-50"
            >
              <option value="">
                {isLoadingIndustries ? "Loading industries..." : "Select industry"}
              </option>
              {industries.map((ind) => (
                <option key={ind.code} value={ind.code}>
                  {ind.title}
                </option>
              ))}
            </select>
          </div>
        )}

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
            className="w-full h-64 resize-none rounded-xl border border-teams-divider bg-teams p-4 text-sm text-foreground leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-teams-divider transition-all placeholder:text-muted-foreground/60 disabled:opacity-50"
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
