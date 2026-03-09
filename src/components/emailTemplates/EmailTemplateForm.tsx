import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, CheckCircle2, ChevronsUpDown, Loader2, Pencil, Plus, X } from "lucide-react";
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
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

  const [manageTypesOpen, setManageTypesOpen] = useState(false);
  const [typeEditTarget, setTypeEditTarget] = useState<EmailTemplateType | null>(null);
  const [typeNameInput, setTypeNameInput] = useState("");
  const [typeSequenceInput, setTypeSequenceInput] = useState<string>("");
  const [typeIsActiveInput, setTypeIsActiveInput] = useState(true);
  const [typeSaving, setTypeSaving] = useState(false);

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

  const fetchCustomerTypes = useCallback(async (): Promise<EmailTemplateType[]> => {
    const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.GET_CUSTOMER_EMAIL_TEMPLATE_TYPES}`, {
      method: "GET",
      headers: {
        accept: "application/json",
        authToken: localStorage.getItem("authToken") || "",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch customer email template types: ${response.status}`);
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

  const sortTypes = useCallback((list: EmailTemplateType[]): EmailTemplateType[] => {
    return list
      .slice()
      .sort((a, b) => (a?.showSequence ?? 0) - (b?.showSequence ?? 0) || (a?.name || "").localeCompare(b?.name || ""));
  }, []);

  const refreshTypes = useCallback(
    async (opts?: { preferSelectedId?: string | null }) => {
      const preferSelectedId = opts?.preferSelectedId ?? selectedType?.id ?? null;

      const [base, customer] = await Promise.all([
        fetchTypes(),
        fetchCustomerTypes(),
      ]);

      const map = new Map<string, EmailTemplateType>();
      for (const t of [...base, ...customer]) {
        if (t?.id) map.set(t.id, t);
      }

      const sorted = sortTypes(Array.from(map.values()));
      setTypes(sorted);
      try {
        await saveEmailTemplateTypesCache(sorted);
      } catch {
        // non-blocking
      }

      if (preferSelectedId) {
        const match = sorted.find((t) => t.id === preferSelectedId) || null;
        setSelectedType(match);
      }
    },
    [fetchCustomerTypes, fetchTypes, selectedType?.id, sortTypes]
  );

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
      const [base, customer] = await Promise.all([
        fetchTypes(),
        fetchCustomerTypes(),
      ]);

      const map = new Map<string, EmailTemplateType>();
      for (const t of [...base, ...customer]) {
        if (t?.id) map.set(t.id, t);
      }

      const sorted = sortTypes(Array.from(map.values()));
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
  }, [editingTemplate?.emailTypeId, fetchCustomerTypes, fetchTypes, sortTypes, toast]);

  useEffect(() => {
    loadTypes();
  }, [loadTypes]);

  const openCreateType = () => {
    setTypeEditTarget(null);
    setTypeNameInput(typeSearch.trim());
    setTypeSequenceInput("");
    setTypeIsActiveInput(true);
    setManageTypesOpen(true);
  };

  const openEditType = (t: EmailTemplateType) => {
    setTypeEditTarget(t);
    setTypeNameInput(t?.name || "");
    setTypeSequenceInput(String(t?.showSequence ?? 0));
    setTypeIsActiveInput(!!t?.isActive);
    setManageTypesOpen(true);
  };

  const handleSaveType = async () => {
    const nameTrimmed = typeNameInput.trim();
    if (!nameTrimmed) {
      toast({
        variant: "destructive",
        title: "Name is required",
        description: "Please enter an email type name.",
      });
      return;
    }

    const parsedSequence = Number(typeSequenceInput);
    if (!Number.isFinite(parsedSequence) || parsedSequence < 0) {
      toast({
        variant: "destructive",
        title: "Invalid sequence",
        description: "Show sequence must be a non-negative number.",
      });
      return;
    }

    setTypeSaving(true);
    try {
      if (!typeEditTarget) {
        const payload = {
          Name: nameTrimmed,
          ShowSequence: parsedSequence,
        };

        const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.CREATE_EMAIL_TEMPLATE_TYPE}`, {
          method: "POST",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Failed to create email template type: ${response.status}`);
        }

        let createdType: EmailTemplateType | null = null;
        let responseTypes: EmailTemplateType[] = [];
        try {
          const raw = (await response.json()) as unknown;
          if (raw && typeof raw === "object") {
            const obj = raw as Record<string, unknown>;
            createdType = (obj.emailTemplateType as EmailTemplateType) ?? (obj.EmailTemplateType as EmailTemplateType) ?? null;
            responseTypes =
              (obj.emailTemplateTypes as EmailTemplateType[]) ??
              (obj.EmailTemplateTypes as EmailTemplateType[]) ??
              [];
          }
        } catch {
          // non-blocking: some backends return empty responses
        }

        toast({
          title: "Email type created",
          description: `${nameTrimmed} has been created.`,
        });

        // Merge customer-related types (if returned) and the created type into the current list.
        // This avoids relying solely on the GET endpoint and makes the new type appear immediately.
        if ((createdType && createdType.id) || (Array.isArray(responseTypes) && responseTypes.length > 0)) {
          const merged = [...types, ...(Array.isArray(responseTypes) ? responseTypes : [])];
          if (createdType && createdType.id) merged.push(createdType);

          const map = new Map<string, EmailTemplateType>();
          for (const t of merged) {
            if (t?.id) map.set(t.id, t);
          }

          const sorted = sortTypes(Array.from(map.values()));
          setTypes(sorted);

          if (createdType?.id) {
            const selected = sorted.find((t) => t.id === createdType!.id) || createdType;
            setSelectedType(selected);
          }

          try {
            await saveEmailTemplateTypesCache(sorted);
          } catch {
            // non-blocking
          }
        } else {
          await refreshTypes();
        }
      } else {
        const payload = {
          Id: typeEditTarget.id,
          Name: nameTrimmed,
          ShowSequence: parsedSequence,
          IsActive: typeIsActiveInput,
        };

        const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.UPDATE_EMAIL_TEMPLATE_TYPE}`, {
          method: "PUT",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Failed to update email template type: ${response.status}`);
        }

        toast({
          title: "Email type updated",
          description: `${nameTrimmed} has been updated.`,
        });

        await refreshTypes({ preferSelectedId: typeEditTarget.id });
      }

      setManageTypesOpen(false);
      setTypeEditTarget(null);
    } catch (error) {
      console.error("Error saving email template type:", error);
      toast({
        variant: "destructive",
        title: "Failed to save email type",
        description: "Please try again later.",
      });
    } finally {
      setTypeSaving(false);
    }
  };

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
          <h2 className="text-xs font-semibold">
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
              <label htmlFor="name" className="text-xs font-medium">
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
              <label className="text-xs font-medium">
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
                  <Command className="w-full" shouldFilter={false}>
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
                        <CommandItem
                          value="__add_email_type__"
                          onSelect={() => {
                            setTypePopoverOpen(false);
                            openCreateType();
                          }}
                          className="cursor-pointer"
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Add email type
                        </CommandItem>
                        {selectedType && (
                          <CommandItem
                            value="__edit_selected_email_type__"
                            onSelect={() => {
                              setTypePopoverOpen(false);
                              openEditType(selectedType);
                            }}
                            className="cursor-pointer"
                          >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit selected
                          </CommandItem>
                        )}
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
              <label htmlFor="subject" className="text-xs font-medium">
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
              <label htmlFor="template" className="text-xs font-medium">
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
              <label className="text-xs font-medium">Citations</label>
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
                        className="text-xs text-[#444791] hover:underline break-all"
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
                    <label className="text-xs font-medium">Versions</label>
                    <div className="rounded-md border border-teams-divider bg-teams p-3">
                      {isVersionsLoading ? (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" /> Loading versions...
                        </div>
                      ) : versions.length === 0 ? (
                        <div className="text-xs text-muted-foreground">No versions found.</div>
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
                                      <p className="text-xs font-medium">v{v.versionNumber}</p>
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

        <Dialog
          open={manageTypesOpen}
          onOpenChange={(open) => {
            if (typeSaving) return;
            setManageTypesOpen(open);
            if (!open) {
              setTypeEditTarget(null);
            }
          }}
        >
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{typeEditTarget ? "Edit Email Type" : "Add Email Type"}</DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-medium">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={typeNameInput}
                  onChange={(e) => setTypeNameInput(e.target.value)}
                  disabled={typeSaving}
                  placeholder="e.g. Follow-up"
                  className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium">
                  Show Sequence <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={typeSequenceInput}
                  onChange={(e) => setTypeSequenceInput(e.target.value)}
                  disabled={typeSaving}
                  placeholder="0"
                  className="w-full h-10 px-3 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-50"
                />
              </div>

              {typeEditTarget && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={typeIsActiveInput}
                    onChange={(e) => setTypeIsActiveInput(e.target.checked)}
                    disabled={typeSaving}
                  />
                  Active
                </label>
              )}
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setManageTypesOpen(false)}
                disabled={typeSaving}
                className="px-4 py-2 rounded-md bg-teams-hover teams-transition disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveType}
                disabled={typeSaving}
                className="px-4 py-2 rounded-md bg-teams-icon-hover text-primary-foreground teams-transition hover:bg-teams-icon-hover/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {typeSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                {typeEditTarget ? "Update" : "Create"}
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

