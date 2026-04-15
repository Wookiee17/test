import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronsUpDown, Loader2, X } from "lucide-react";
import type { PromptVariable } from "./PromptsPageView";
import { getCoreLlmModels, runCorePromptPreview } from "@/api/promptsApi";
import { config } from "@/config/env";
import { API_BASE_URL, cn, GetCompaniesPaginated, GetContactsPaginated, SearchCompaniesPaginated, SearchContacts } from "@/lib/utils";
import type { Company, Contact } from "@/types";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { containsMarkdown } from "@/utils/markdownUtils";
import { useToast } from "@/hooks/use-toast";
import { ApiError } from "@/api/promptsApi";

const extractListFromPagedResponse = <T,>(raw: unknown, keys: string[]): T[] => {
    if (Array.isArray(raw)) return raw as T[];
    if (!raw || typeof raw !== "object") return [];

    const obj = raw as Record<string, unknown>;
    for (const key of keys) {
        const value = obj[key];
        if (Array.isArray(value)) return value as T[];
    }

    const nestedData = obj.data;
    if (nestedData && typeof nestedData === "object") {
        const nested = nestedData as Record<string, unknown>;
        for (const key of keys) {
            const value = nested[key];
            if (Array.isArray(value)) return value as T[];
        }
    }

    return [];
};

const fetchAllPages = async <T,>(
    makeUrl: (page: number, pageSize: number) => string,
    authToken: string,
    listKeys: string[],
    pageSize = 50
): Promise<T[]> => {
    const maxPages = 200;
    const results: T[] = [];

    for (let page = 1; page <= maxPages; page += 1) {
        const url = makeUrl(page, pageSize);
        const resp = await fetch(url, {
            method: "GET",
            headers: {
                accept: "application/json",
                authToken,
            },
        });

        if (!resp.ok) break;

        const raw = (await resp.json()) as unknown;
        const pageItems = extractListFromPagedResponse<T>(raw, listKeys);
        if (!Array.isArray(pageItems) || pageItems.length === 0) break;

        results.push(...pageItems);

        if (pageItems.length < pageSize) break;
    }

    return results;
};

interface PreviewModalProps {
    content: string;
    variables: PromptVariable[];
    promptTypeId?: string;
    promptTypeName?: string;
    onClose: () => void;
}

export function PreviewModal({ content, variables, promptTypeId, promptTypeName, onClose }: PreviewModalProps) {
    const modelsXClient = config.app.isProd ? "saleslife" : "saleslife-dev";
    const runXClient = "saleslife";

    const { toast } = useToast();

    const outputSectionRef = useRef<HTMLDivElement | null>(null);

    const CONTACT_CHAT_PROMPT_TYPE_ID = "cadcd07d-66cf-48de-b5dd-8fea414cbbee";
    const COMPANY_CHAT_PROMPT_TYPE_ID = "7003143b-9a59-4e44-bf31-75bba8b36992";

    const isContactChat = (promptTypeId || "").toLowerCase() === CONTACT_CHAT_PROMPT_TYPE_ID;
    const isCompanyChat = (promptTypeId || "").toLowerCase() === COMPANY_CHAT_PROMPT_TYPE_ID;

    const lowerPromptTypeName = (promptTypeName || "").toLowerCase();
    const isDmGeneration = lowerPromptTypeName.includes("dm") && lowerPromptTypeName.includes("generation");
    const isEmailGeneration = lowerPromptTypeName.includes("email") && lowerPromptTypeName.includes("generation");

    const shouldShowContactSelector = isContactChat || isDmGeneration || isEmailGeneration;
    const shouldShowCompanySelector = isCompanyChat;

    const requestType = useMemo(() => {
        if (isContactChat) return "contact-chat";
        if (isCompanyChat) return "company-chat";
        if (isEmailGeneration) return "email-generation";
        if (isDmGeneration) return "dm-generation";
        return undefined;
    }, [isContactChat, isCompanyChat, isDmGeneration, isEmailGeneration]);

    const [isModelsLoading, setIsModelsLoading] = useState(false);
    const [modelsError, setModelsError] = useState<string | null>(null);
    const [modelsByProvider, setModelsByProvider] = useState<Array<{ name: string; models: string[] }>>([]);

    const allModelOptions = useMemo(() => {
        return modelsByProvider.flatMap((p) => p.models.map((m) => ({ provider: p.name, model: m })));
    }, [modelsByProvider]);

    const [selectedModel, setSelectedModel] = useState<string>("");
    const [variableValues, setVariableValues] = useState<Record<string, string>>({});

    const [contactSearch, setContactSearch] = useState("");
    const [contactPopoverOpen, setContactPopoverOpen] = useState(false);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [isContactsLoading, setIsContactsLoading] = useState(false);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

    const [companySearch, setCompanySearch] = useState("");
    const [companyPopoverOpen, setCompanyPopoverOpen] = useState(false);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [isCompaniesLoading, setIsCompaniesLoading] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);

    const [isRunning, setIsRunning] = useState(false);
    const [runError, setRunError] = useState<string | null>(null);
    const [outputs, setOutputs] = useState<Array<{ name: string; model: string; output: string }>>([]);

    useEffect(() => {
        if (outputs.length === 0) return;
        outputSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, [outputs]);

    const templateVariables = useMemo(() => {
        const matches = content.match(/\{\{\w+\}\}/g) || [];
        const names = matches.map((m) => m.replace("{{", "").replace("}}", ""));
        return Array.from(new Set(names));
    }, [content]);

    const requiredVariableNames = useMemo(() => {
        return templateVariables;
    }, [templateVariables]);

    useEffect(() => {
        setVariableValues((prev) => {
            const next: Record<string, string> = { ...prev };
            for (const v of requiredVariableNames) {
                if (next[v] === undefined) next[v] = "";
            }
            return next;
        });
    }, [requiredVariableNames]);

    useEffect(() => {
        // Reset selections when switching prompt type
        setSelectedContact(null);
        setSelectedCompany(null);
        setContactSearch("");
        setCompanySearch("");
        setContacts([]);
        setCompanies([]);
        setContactPopoverOpen(false);
        setCompanyPopoverOpen(false);
    }, [promptTypeId]);

    useEffect(() => {
        // Auto-inject entity context into the preview variables without showing the variable UI.
        // This keeps preview usable while hiding raw variables.
        setVariableValues((prev) => {
            const next = { ...prev };

            if (shouldShowContactSelector) {
                const c = selectedContact;
                if (c) {
                    next.first_name = c.firstName || "";
                    next.last_name = c.lastName || "";
                    next.job_title = c.designation || "";
                    next.email = c.email || "";
                    next.linkedin_url = c.linkedin || "";
                    next.contact_name = c.displayName || `${c.firstName} ${c.lastName}`.trim();
                    next.contact_id = c.id || "";
                } else {
                    // Ensure required keys exist but stay empty
                    next.contact_id = next.contact_id ?? "";
                }
            }

            if (shouldShowCompanySelector) {
                // Clear contact-ish fields
                delete next.first_name;
                delete next.last_name;
                delete next.job_title;
                delete next.email;
                delete next.linkedin_url;
                delete next.contact_name;
                delete next.contact_id;

                const c = selectedCompany;
                if (c) {
                    next.company_name = c.name || "";
                    next.domain = c.domain || c.website || "";
                    next.company_domain = c.domain || c.website || "";
                    next.company_id = c.id || "";
                } else {
                    next.company_id = next.company_id ?? "";
                }
            }

            return next;
        });
    }, [shouldShowContactSelector, shouldShowCompanySelector, selectedContact, selectedCompany]);

    useEffect(() => {
        const authToken = localStorage.getItem("authToken") || "";
        if (!authToken) return;

        const fetchContacts = async () => {
            if (!shouldShowContactSelector) return;
            setIsContactsLoading(true);
            try {
                const isSearching = !!contactSearch.trim();
                const makeUrl = (page: number, pageSize: number) =>
                    isSearching
                        ? `${API_BASE_URL}/${SearchContacts}?query=${encodeURIComponent(contactSearch)}&page=${page}&pageSize=${pageSize}`
                        : `${API_BASE_URL}/${GetContactsPaginated}?page=${page}&pageSize=${pageSize}&filter=alphabetical`;

                const all = await fetchAllPages<Contact>(makeUrl, authToken, ["contacts", "Contacts"]);
                const filtered = all.filter((c) => c?.isActive !== false && !!(c?.linkedin || "").trim());
                setContacts(filtered);
            } catch (e) {
                console.error("Failed to fetch contacts for preview selector:", e);
                setContacts([]);
            } finally {
                setIsContactsLoading(false);
            }
        };

        fetchContacts();
    }, [shouldShowContactSelector, contactSearch]);

    useEffect(() => {
        const authToken = localStorage.getItem("authToken") || "";
        if (!authToken) return;

        const fetchCompanies = async () => {
            if (!shouldShowCompanySelector) return;
            setIsCompaniesLoading(true);
            try {
                const isSearching = !!companySearch.trim();
                const makeUrl = (page: number, pageSize: number) =>
                    isSearching
                        ? `${API_BASE_URL}/${SearchCompaniesPaginated}?query=${encodeURIComponent(companySearch)}&page=${page}&pageSize=${pageSize}`
                        : `${API_BASE_URL}/${GetCompaniesPaginated}?page=${page}&pageSize=${pageSize}`;

                const all = await fetchAllPages<Company>(makeUrl, authToken, ["companies", "Companies"]);
                const filtered = all.filter((c) => c?.isActive !== false && !!((c?.domain || c?.website || "").trim()));
                setCompanies(filtered);
            } catch (e) {
                console.error("Failed to fetch companies for preview selector:", e);
                setCompanies([]);
            } finally {
                setIsCompaniesLoading(false);
            }
        };

        fetchCompanies();
    }, [shouldShowCompanySelector, companySearch]);

    useEffect(() => {
        let mounted = true;
        const loadModels = async () => {
            setIsModelsLoading(true);
            setModelsError(null);
            try {
                const res = await getCoreLlmModels(modelsXClient);
                const providers = res?.data?.models || [];

                if (!mounted) return;
                setModelsByProvider(providers);

                const first = providers?.[0]?.models?.[0];
                if (first) setSelectedModel((prev) => prev || first);
            } catch (e) {
                if (!mounted) return;
                setModelsError(e instanceof Error ? e.message : "Failed to fetch models");
                setModelsByProvider([]);
            } finally {
                if (mounted) {
                    setIsModelsLoading(false);
                }
            }
        };

        loadModels();
        return () => {
            mounted = false;
        };
    }, [modelsXClient]);

    const handleRun = async () => {
        setIsRunning(true);
        setRunError(null);
        setOutputs([]);
        try {
            if (!selectedModel) {
                throw new Error("Please select a model");
            }

            const requiredValues: Record<string, string> | undefined =
                requiredVariableNames.length > 0
                    ? requiredVariableNames.reduce<Record<string, string>>((acc, key) => {
                          acc[key] = (variableValues?.[key] || "").trim();
                          return acc;
                      }, {})
                    : undefined;

            if (requiredVariableNames.length > 0) {
                const missing = requiredVariableNames.filter((k) => !((variableValues?.[k] || "").trim()));
                if (missing.length > 0) {
                    throw new Error("Please fill all variables before running preview");
                }
            }

            const metadata: Record<string, string> | undefined = shouldShowContactSelector
                ? (selectedContact?.linkedin ? { linkedin_url: selectedContact.linkedin } : undefined)
                : shouldShowCompanySelector
                  ? ({ domain: (selectedCompany?.domain || selectedCompany?.website || "").trim() } as Record<string, string>)
                  : undefined;

            if (shouldShowContactSelector && selectedContact && !selectedContact.linkedin?.trim()) {
                throw new Error("Selected contact does not have a LinkedIn URL");
            }

            if (shouldShowCompanySelector && selectedCompany && !((selectedCompany.domain || selectedCompany.website || "").trim())) {
                throw new Error("Selected company does not have a domain");
            }

            const res = await runCorePromptPreview(
                {
                    model: selectedModel,
                    prompt: content,
                    type: requestType,
                    metadata,
                    ...(requiredValues ? { variables: requiredValues } : {}),
                },
                runXClient
            );

            if (res && res.success === false) {
                if (res.error_code === "G009") {
                    throw new Error("Linkedin url is wrong for the selected contact.");
                }
                throw new Error(res.message || res.error || "Failed to run preview");
            }

            const results = res?.data?.results || [];
            setOutputs(results);
        } catch (e) {
            const message =
                e instanceof ApiError && e.code === "G009"
                    ? "Linkedin url is wrong for the selected contact."
                    : e instanceof Error
                      ? e.message
                      : "Failed to run preview";
            setRunError(message);
            toast({
                title: "Error",
                description: message,
                variant: "destructive",
            });
        } finally {
            setIsRunning(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative z-10 w-full max-w-3xl mx-4 max-h-[80vh] rounded-2xl border border-teams-divider bg-teams shadow-2xl flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-teams-divider bg-gradient-to-r from-teams-hover/30 to-transparent">
                    <div>
                        <h2 className="font-bold text-foreground">Preview</h2>
                        <p className="text-xs text-muted-foreground mt-0.5">Run this prompt against an LLM and see the output</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-teams-hover teams-transition"
                    >
                        <X className="w-5 h-5 text-foreground" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <div className="text-xs font-medium text-muted-foreground mb-1">Model</div>
                                <div className="relative">
                                    <select
                                        value={selectedModel}
                                        onChange={(e) => setSelectedModel(e.target.value)}
                                        disabled={isModelsLoading || isRunning}
                                        className="w-full rounded-xl border border-teams-divider bg-teams px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed"
                                    >
                                        {allModelOptions.length === 0 ? (
                                            <option value="">{isModelsLoading ? "Loading models..." : "No models"}</option>
                                        ) : (
                                            allModelOptions.map((opt) => (
                                                <option key={`${opt.provider}-${opt.model}`} value={opt.model}>
                                                    {opt.provider} {"\u2014"} {opt.model}
                                                </option>
                                            ))
                                        )}
                                    </select>
                                    {isModelsLoading && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                                        </div>
                                    )}
                                </div>
                                {modelsError && <div className="mt-2 text-xs text-red-400">{modelsError}</div>}
                            </div>

                            <div className="md:text-right md:self-end">
                                <button
                                    type="button"
                                    onClick={handleRun}
                                    disabled={
                                        isRunning ||
                                        isModelsLoading ||
                                        (requiredVariableNames.length > 0 &&
                                            requiredVariableNames.some((k) => !((variableValues?.[k] || "").trim())))
                                    }
                                    className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-xl bg-teams-icon-hover text-white hover:bg-teams-icon-hover/90 teams-transition disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                                >
                                    {isRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                                    Run Preview
                                </button>
                            </div>
                        </div>

                        {shouldShowContactSelector && (
                            <div className="rounded-xl border border-teams-divider bg-teams-hover/20 p-4">
                                <div className="text-xs font-medium text-muted-foreground mb-1">
                                    Select contact (only contacts with LinkedIn URL are shown)
                                </div>
                                <Popover open={contactPopoverOpen} onOpenChange={setContactPopoverOpen}>
                                    <PopoverTrigger asChild>
                                        <button
                                            type="button"
                                            disabled={isRunning}
                                            className={cn(
                                                "w-full rounded-xl border border-teams-divider bg-teams px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-between",
                                                !selectedContact && "text-muted-foreground"
                                            )}
                                        >
                                            <span className="truncate">
                                                {selectedContact
                                                    ? selectedContact.displayName || `${selectedContact.firstName} ${selectedContact.lastName}`.trim()
                                                    : "Select contact..."}
                                            </span>
                                            {isContactsLoading ? (
                                                <Loader2 className="w-4 h-4 animate-spin opacity-60" />
                                            ) : (
                                                <ChevronsUpDown className="w-4 h-4 opacity-60" />
                                            )}
                                        </button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                                        <Command>
                                            <CommandInput
                                                placeholder="Search contacts..."
                                                value={contactSearch}
                                                onValueChange={setContactSearch}
                                            />
                                            <CommandList>
                                                <CommandEmpty>
                                                    {isContactsLoading ? "Loading..." : "No contacts found"}
                                                </CommandEmpty>
                                                <CommandGroup>
                                                    {contacts.map((c) => {
                                                        const label = c.displayName || `${c.firstName} ${c.lastName}`.trim();
                                                        return (
                                                            <CommandItem
                                                                key={c.id}
                                                                value={label}
                                                                onSelect={() => {
                                                                    setSelectedContact(c);
                                                                    setContactPopoverOpen(false);
                                                                }}
                                                                className="cursor-pointer"
                                                            >
                                                                <Check
                                                                    className={cn(
                                                                        "mr-2 h-4 w-4",
                                                                        selectedContact?.id === c.id ? "opacity-100" : "opacity-0"
                                                                    )}
                                                                />
                                                                <span className="truncate">{label}</span>
                                                            </CommandItem>
                                                        );
                                                    })}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>
                        )}

                        {requiredVariableNames.length > 0 && (
                            <div className="rounded-xl border border-teams-divider bg-teams-hover/20 p-4">
                                <div className="text-xs font-medium text-muted-foreground mb-3">Fill variables</div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {requiredVariableNames.map((name) => (
                                        <div key={name}>
                                            <label className="block text-xs text-muted-foreground mb-1">{name}</label>
                                            <input
                                                value={variableValues[name] || ""}
                                                onChange={(e) =>
                                                    setVariableValues((prev) => ({
                                                        ...prev,
                                                        [name]: e.target.value,
                                                    }))
                                                }
                                                disabled={isRunning}
                                                className="w-full rounded-xl border border-teams-divider bg-teams px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed"
                                                placeholder={`Enter ${name}`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {shouldShowCompanySelector && (
                            <div className="rounded-xl border border-teams-divider bg-teams-hover/20 p-4">
                                <div className="text-xs font-medium text-muted-foreground mb-1">
                                    Select company (only companies with Domain are shown)
                                </div>
                                <Popover open={companyPopoverOpen} onOpenChange={setCompanyPopoverOpen}>
                                    <PopoverTrigger asChild>
                                        <button
                                            type="button"
                                            disabled={isRunning}
                                            className={cn(
                                                "w-full rounded-xl border border-teams-divider bg-teams px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-between",
                                                !selectedCompany && "text-muted-foreground"
                                            )}
                                        >
                                            <span className="truncate">
                                                {selectedCompany ? selectedCompany.name : "Select company..."}
                                            </span>
                                            {isCompaniesLoading ? (
                                                <Loader2 className="w-4 h-4 animate-spin opacity-60" />
                                            ) : (
                                                <ChevronsUpDown className="w-4 h-4 opacity-60" />
                                            )}
                                        </button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                                        <Command>
                                            <CommandInput
                                                placeholder="Search companies..."
                                                value={companySearch}
                                                onValueChange={setCompanySearch}
                                            />
                                            <CommandList>
                                                <CommandEmpty>
                                                    {isCompaniesLoading ? "Loading..." : "No companies found"}
                                                </CommandEmpty>
                                                <CommandGroup>
                                                    {companies.map((c) => (
                                                        <CommandItem
                                                            key={c.id}
                                                            value={c.name}
                                                            onSelect={() => {
                                                                setSelectedCompany(c);
                                                                setCompanyPopoverOpen(false);
                                                            }}
                                                            className="cursor-pointer"
                                                        >
                                                            <Check
                                                                className={cn(
                                                                    "mr-2 h-4 w-4",
                                                                    selectedCompany?.id === c.id ? "opacity-100" : "opacity-0"
                                                                )}
                                                            />
                                                            <span className="truncate">{c.name}</span>
                                                        </CommandItem>
                                                    ))}
                                                </CommandGroup>
                                            </CommandList>
                                        </Command>
                                    </PopoverContent>
                                </Popover>
                            </div>
                        )}

                        <div>
                            <div className="text-xs font-medium text-muted-foreground mb-2">Prompt</div>
                            <div className="bg-teams-hover/30 rounded-xl p-4 border border-teams-divider">
                                <pre className="whitespace-pre-wrap text-xs text-foreground font-mono leading-relaxed">{content}</pre>
                            </div>
                        </div>

                        {runError && (
                            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                                {runError}
                            </div>
                        )}

                        {outputs.length > 0 && (
                            <div ref={outputSectionRef} className="space-y-3">
                                <div className="text-xs font-medium text-muted-foreground">Output</div>
                                {outputs.map((r, idx) => (
                                    <div key={`${r.name}-${r.model}-${idx}`} className="bg-teams-hover/30 rounded-xl p-4 border border-teams-divider">
                                        <div className="text-xs text-muted-foreground mb-2">{r.name} &mdash; {r.model}</div>
                                        {containsMarkdown(r.output) ? (
                                            <div className="markdown-content text-sm text-foreground leading-relaxed">
                                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                    {r.output}
                                                </ReactMarkdown>
                                            </div>
                                        ) : (
                                            <pre className="whitespace-pre-wrap text-sm text-foreground font-sans leading-relaxed">{r.output}</pre>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-teams-divider bg-teams">
                    <div className="flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-5 py-2.5 text-sm font-medium rounded-xl bg-teams-hover hover:bg-teams-icon-hover text-foreground hover:text-white teams-transition shadow-md"
                        >
                            Close Preview
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default PreviewModal;

