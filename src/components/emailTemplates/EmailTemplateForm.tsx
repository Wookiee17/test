import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, CheckCircle2, ChevronsUpDown, Loader2, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { API_BASE_URL, API_ENDPOINTS } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  clearExpiredEmailTemplateTypesCache,
  getEmailTemplateTypesCache,
  saveEmailTemplateTypesCache,
} from "@/utils/indexedDB";
import {
  EmailTemplate,
  EmailTemplatePayload,
  EmailTemplateType,
  EmailTemplateTypeResponseModel,
  EmailTemplateVersion,
} from "@/types";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface EmailTemplateFormProps {
  onClose: () => void;
  onSubmit: (payload: EmailTemplatePayload) => Promise<void>;
  editingTemplate?: EmailTemplate | null;
  isLoading?: boolean;
  versions?: EmailTemplateVersion[];
  isVersionsLoading?: boolean;
  onMakeLive?: (version: EmailTemplateVersion) => void;
}

const isValidCitationUrl = (value: string): boolean => {
  const trimmed = value.trim();
  return trimmed.startsWith("http://") || trimmed.startsWith("https://");
};

export function EmailTemplateForm({
  onClose,
  onSubmit,
  editingTemplate = null,
  isLoading = false,
  versions = [],
  isVersionsLoading = false,
  onMakeLive,
}: EmailTemplateFormProps) {
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [template, setTemplate] = useState("");

  const [types, setTypes] = useState<EmailTemplateType[]>([]);
  const [typesLoading, setTypesLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<EmailTemplateType | null>(null);

  const [typePopoverOpen, setTypePopoverOpen] = useState(false);
  const [typeSearch, setTypeSearch] = useState("");

  const [citationInput, setCitationInput] = useState("");
  const [citations, setCitations] = useState<string[]>([]);

  useEffect(() => {
    if (!editingTemplate) return;

    setName(editingTemplate.name || "");
    setSubject(editingTemplate.subject || "");
    setTemplate(editingTemplate.template || "");

    const initialCitations = (editingTemplate.citations || "")
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);
    setCitations(Array.from(new Set(initialCitations)));
  }, [editingTemplate]);

  const filteredTypes = useMemo(() => {
    const q = typeSearch.trim().toLowerCase();
    if (!q) return types;
    return types.filter((t) => (t.name || "").toLowerCase().includes(q));
  }, [types, typeSearch]);

  const fetchTypes = useCallback(async (): Promise<EmailTemplateType[]> => {
    const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.GET_EMAIL_TEMPLATE_TYPES}`, {
      method: "GET",
      headers: {
        accept: "application/json",
        authToken: localStorage.getItem("authToken") || "",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch email template types: ${response.status}`);
    }

    const raw = (await response.json()) as EmailTemplateTypeResponseModel | unknown;
    if (!raw || typeof raw !== "object") return [];

    const model = raw as EmailTemplateTypeResponseModel;
    const list =
      model.emailTemplateTypes ??
      model.EmailTemplateTypes ??
      [];

    return Array.isArray(list) ? list : [];
  }, []);

  const loadTypes = useCallback(async () => {
    setTypesLoading(true);

    try {
      await clearExpiredEmailTemplateTypesCache();
    } catch {
      // non-blocking
    }

    try {
      const cached = await getEmailTemplateTypesCache();
      if (cached && cached.length > 0) {
        setTypes(cached);

        if (editingTemplate?.emailTypeId) {
          const match = cached.find((t) => t.id === editingTemplate.emailTypeId) || null;
          setSelectedType(match);
        }
      }
    } catch {
      // non-blocking
    }

    try {
      const fresh = await fetchTypes();
      const sorted = fresh.slice().sort((a, b) => (a?.name || "").localeCompare(b?.name || ""));
      setTypes(sorted);

      try {
        await saveEmailTemplateTypesCache(sorted);
      } catch {
        // non-blocking
      }

      if (editingTemplate?.emailTypeId) {
        const match = sorted.find((t) => t.id === editingTemplate.emailTypeId) || null;
        setSelectedType(match);
      }
    } catch (error) {
      console.error("Error loading email template types:", error);
      toast({
        variant: "destructive",
        title: "Failed to load email types",
        description: "Please refresh the page or try again later.",
      });
    } finally {
      setTypesLoading(false);
    }
  }, [editingTemplate?.emailTypeId, fetchTypes, toast]);

  useEffect(() => {
    loadTypes();
  }, [loadTypes]);

  const handleAddCitation = () => {
    const raw = citationInput.trim();
    if (!raw) return;

    if (!isValidCitationUrl(raw)) {
      toast({
        variant: "destructive",
        title: "Invalid URL",
        description: "Citations must start with http:// or https://",
      });
      return;
    }

    const normalized = raw.trim();
    setCitations((prev) => {
      const set = new Set(prev.map((x) => x.trim()));
      set.add(normalized);
      return Array.from(set);
    });
    setCitationInput("");
  };

  const handleRemoveCitation = (value: string) => {
    setCitations((prev) => prev.filter((c) => c !== value));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast({
        variant: "destructive",
        title: "Name is required",
        description: "Please enter a name for the email template.",
      });
      return;
    }

    if (!selectedType) {
      toast({
        variant: "destructive",
        title: "Email type is required",
        description: "Please select an email type.",
      });
      return;
    }

    if (!subject.trim()) {
      toast({
        variant: "destructive",
        title: "Subject is required",
        description: "Please enter an email subject.",
      });
      return;
    }

    if (!template.trim()) {
      toast({
        variant: "destructive",
        title: "Template is required",
        description: "Please enter the email template body.",
      });
      return;
    }

    const cleanedCitations = citations
      .map((c) => c.trim())
      .filter(Boolean)
      .filter(isValidCitationUrl);

    const payload: EmailTemplatePayload = {
      name: name.trim(),
      emailTypeId: selectedType.id,
      subject: subject.trim(),
      template: template.trim(),
      citations: cleanedCitations.join(","),
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch {
      // manager will toast
    }
  };

  return (
    <div className="flex-1 h-full bg-teams overflow-y-auto">
      <div className="mx-auto w-full max-w-5xl">
        <div className="p-6 border-b border-teams-divider flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {editingTemplate ? "Edit Email Template" : "Add New Email Template"}
          </h2>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="w-8 h-8 rounded-md flex items-center justify-center bg-teams-hover teams-transition disabled:opacity-50"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 space-y-6">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isLoading}
                placeholder="Enter template name..."
                className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Email Type <span className="text-red-500">*</span>
              </label>
              <Popover
                open={typePopoverOpen}
                onOpenChange={(open) => {
                  setTypePopoverOpen(open);
                  if (open) setTypeSearch("");
                }}
              >
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    disabled={isLoading}
                    className={cn(
                      "w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 flex items-center justify-between",
                      !selectedType && "text-muted-foreground"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {selectedType ? selectedType.name : "Select email type..."}
                    </div>
                    <div className="flex self-center">
                      {typesLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-primary" />
                      ) : (
                        <ChevronsUpDown className="h-4 w-4 opacity-50" />
                      )}
                    </div>
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0" align="start">
                  <Command className="w-full">
                    <CommandInput
                      placeholder="Search email types..."
                      className="h-9"
                      value={typeSearch}
                      onValueChange={setTypeSearch}
                    />
                    <CommandList>
                      <CommandEmpty>
                        {typesLoading ? (
                          <div className="flex items-center justify-center p-4">
                            <Loader2 className="h-5 w-5 animate-spin text-primary" />
                          </div>
                        ) : (
                          <div className="py-2 px-4 text-sm text-muted-foreground">No email types found</div>
                        )}
                      </CommandEmpty>
                      <CommandGroup>
                        {filteredTypes.map((t) => (
                          <CommandItem
                            key={t.id}
                            value={t.name}
                            onSelect={() => {
                              setSelectedType(t);
                              setTypePopoverOpen(false);
                            }}
                            className="cursor-pointer"
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                selectedType?.id === t.id ? "opacity-100" : "opacity-0"
                              )}
                            />
                            {t.name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <label htmlFor="subject" className="text-sm font-medium">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                id="subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={isLoading}
                placeholder="Enter email subject..."
                className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="template" className="text-sm font-medium">
                Template <span className="text-red-500">*</span>
              </label>
              <textarea
                id="template"
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                disabled={isLoading}
                rows={10}
                placeholder="Enter email template..."
                className="w-full px-3 py-2 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50 resize-vertical"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Citations</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={citationInput}
                  onChange={(e) => setCitationInput(e.target.value)}
                  disabled={isLoading}
                  placeholder="https://example.com"
                  className="flex-1 h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddCitation();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddCitation}
                  disabled={isLoading}
                  className="w-10 h-10 rounded-md flex items-center justify-center bg-teams-hover teams-transition disabled:opacity-50"
                  aria-label="Add citation"
                  title="Add citation"
                >
                  <Plus className="w-5 h-5 text-foreground" />
                </button>
              </div>

              {citations.length > 0 && (
                <div className="rounded-md border border-teams-divider bg-teams p-3 space-y-2">
                  {citations.map((c) => (
                    <div key={c} className="flex items-center justify-between gap-3">
                      <a
                        href={c}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-primary hover:underline break-all"
                      >
                        {c}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleRemoveCitation(c)}
                        disabled={isLoading}
                        className="text-xs text-muted-foreground hover:text-foreground"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-xs text-muted-foreground">
                Only URLs starting with http:// or https:// are accepted.
              </p>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-2 bg-teams-icon-hover text-primary-foreground rounded-md teams-transition hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingTemplate ? "Update" : "Save"}
              </button>
            </div>

            </div>

            {editingTemplate && (
              <div className="w-full lg:w-80 xl:w-96 shrink-0">
                <div className="lg:sticky lg:top-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Versions</label>
                    <div className="rounded-md border border-teams-divider bg-teams p-3">
                      {isVersionsLoading ? (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" /> Loading versions...
                        </div>
                      ) : versions.length === 0 ? (
                        <div className="text-sm text-muted-foreground">No versions found.</div>
                      ) : (
                        <div className="space-y-2">
                          {versions
                            .slice()
                            .sort((a, b) => (b?.versionNumber ?? 0) - (a?.versionNumber ?? 0))
                            .map((v) => {
                              const isLive = !!v.isLive;
                              return (
                                <div
                                  key={v.id}
                                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-teams-hover border border-teams-divider"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <p className="text-sm font-medium">v{v.versionNumber}</p>
                                      {isLive ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] text-green-600 bg-teams-hover">
                                          <CheckCircle2 className="h-3.5 w-3.5" /> Live
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] bg-teams text-muted-foreground border border-teams-divider">
                                          Not Live
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-muted-foreground truncate mt-1">{v.subject}</p>
                                  </div>

                                  {!isLive && (
                                    <button
                                      type="button"
                                      onClick={() => onMakeLive?.(v)}
                                      disabled={!onMakeLive}
                                      title={!onMakeLive ? "Make live not available" : "Make live"}
                                      className={cn(
                                        "h-8 px-3 rounded-md bg-teams teams-transition border border-teams-divider",
                                        !!onMakeLive && "hover:bg-teams-hover",
                                        !onMakeLive && "opacity-50 cursor-not-allowed"
                                      )}
                                    >
                                      <span className="text-xs">Make Live</span>
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
