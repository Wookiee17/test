import { useState, useRef, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { PromptCategorySidebar } from "./PromptCategorySidebar";
import { PromptEditorPanel } from "./PromptEditorPanel";
import { VariablesPanel } from "./VariablesPanel";
import { VersionsPanel } from "./VersionsPanel";
import { HistoryPanel } from "./HistoryPanel";
import { PreviewModal } from "./PreviewModal";
import { SaveModal } from "./SaveModal";
import { CreatePromptForm } from "./CreatePromptForm";
import { DeleteConfirmModal } from "./DeleteConfirmModal";
import {
    getPrompts,
    getPromptById,
    createPrompt,
    updatePrompt,
    deletePrompt,
    getPromptVersions,
    getPromptHistory,
    getPromptBySelectedVersion,
    makeLivePrompt,
    setPromptAccessibleOrgWide,
    undoSetPromptAccessibleOrgWide,
    ApiError,
    getUserReadablePromptError,
} from "@/api/promptsApi";
import type { ApiPrompt, ApiPromptGroup, ApiPromptHistoryEntry, ApiPromptVersion } from "@/api/promptsApi";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";

// Types for the Prompts page
export interface PromptTemplate {
    id: string;
    name: string;
    tags: string[];
    content: string;
    categoryId: string;
    description?: string;
    industry?: string;
    showSequence?: number;
    isAccessibleOrgWide?: boolean;
    promptTypeId?: string;
    promptTypeName?: string;
    isFavourite?: boolean;
    canDelete?: boolean;
}

function formatTimestamp(input?: string): string {
    if (!input) return "";
    const date = new Date(input);
    if (Number.isNaN(date.getTime())) return input;
    return date.toLocaleString();
}

function formatRelativeTime(input?: string): string {
    if (!input) return "";
    const date = new Date(input);
    if (Number.isNaN(date.getTime())) return input;

    const diffMs = date.getTime() - Date.now();
    const diffSeconds = Math.round(diffMs / 1000);

    const absSeconds = Math.abs(diffSeconds);
    const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

    if (absSeconds < 60) {
        return rtf.format(diffSeconds, "second");
    }

    const diffMinutes = Math.round(diffSeconds / 60);
    const absMinutes = Math.abs(diffMinutes);
    if (absMinutes < 60) {
        return rtf.format(diffMinutes, "minute");
    }

    const diffHours = Math.round(diffMinutes / 60);
    const absHours = Math.abs(diffHours);
    if (absHours < 24) {
        return rtf.format(diffHours, "hour");
    }

    const diffDays = Math.round(diffHours / 24);
    const absDays = Math.abs(diffDays);
    if (absDays < 7) {
        return rtf.format(diffDays, "day");
    }

    const diffWeeks = Math.round(diffDays / 7);
    const absWeeks = Math.abs(diffWeeks);
    if (absWeeks < 5) {
        return rtf.format(diffWeeks, "week");
    }

    const diffMonths = Math.round(diffDays / 30);
    const absMonths = Math.abs(diffMonths);
    if (absMonths < 12) {
        return rtf.format(diffMonths, "month");
    }

    const diffYears = Math.round(diffDays / 365);
    return rtf.format(diffYears, "year");
}

function mapApiVersionsToUi(versions: ApiPromptVersion[]): PromptVersion[] {
    return (versions || []).map((v, index) => {
        const versionId = v.promptVersionId || v.id;
        const versionLabel =
            v.version || (v.versionNumber !== undefined ? String(v.versionNumber) : String(index + 1));

        const ts = v.createdDate || v.modifiedDate;

        return {
            version: versionLabel,
            author: v.author || "System",
            timestamp: formatTimestamp(ts),
            displayTimestamp: formatRelativeTime(ts),
            isLive: !!v.isLive,
            content: "",
            promptVersionId: versionId,
        };
    });
}

function mapApiHistoryToUi(history: ApiPromptHistoryEntry[]): PromptHistoryEntry[] {
    return (history || []).map((h) => ({
        author: h.author || "System",
        action: h.actionHappened || h.action || "updated",
        note: h.note || undefined,
        timestamp: formatTimestamp(h.createdDate || h.timestamp),
        displayTimestamp: formatRelativeTime(h.createdDate || h.timestamp),
        content: h.promptText || "",
    }));
}

function getPromptVersionNumber(version: string): number {
    const match = String(version).match(/\d+/);
    const parsed = match ? Number.parseInt(match[0], 10) : Number.NaN;
    return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
}

export interface PromptCategory {
    id: string;
    name: string;
    type: "email" | "research" | "dm" | "other";
    prompts: PromptTemplate[];
    showSequence?: number;
}

export interface PromptVersion {
    version: string;
    author: string;
    timestamp: string;
    displayTimestamp?: string;
    isLive: boolean;
    content: string;
    promptVersionId?: string;
}

export interface PromptHistoryEntry {
    author: string;
    action: string;
    note?: string;
    timestamp: string;
    displayTimestamp?: string;
    content: string;
}

export interface PromptVariable {
    id: string;
    name: string;
    type: "org" | "user";
    value?: string;
    description?: string;
}

// Default variables
const DEFAULT_VARIABLES: PromptVariable[] = [
    { id: "var-1", name: "first_name", type: "user", description: "Contact first name" },
    { id: "var-2", name: "job_title", type: "user", description: "Contact job title" },
    { id: "var-3", name: "company_name", type: "org", description: "Company name" },
    { id: "var-4", name: "industry", type: "org", description: "Industry" },
    { id: "var-5", name: "my_company_name", type: "user", description: "Your company name" },
    { id: "var-6", name: "my_job_title", type: "user", description: "Your job title" },
    { id: "var-7", name: "my_first_name", type: "user", description: "Your first name" },
    { id: "var-8", name: "my_last_name", type: "user", description: "Your last name" },
    { id: "var-9", name: "sl_mini_personalization", type: "org", description: "SalesLife mini personalization" },
    { id: "var-10", name: "sl_paragraph_personalization", type: "org", description: "SalesLife paragraph personalization" },
];

// Helper to determine category type from group name
function getCategoryType(promptTypeName: string): "email" | "research" | "dm" | "other" {
    const lowerName = promptTypeName.toLowerCase();
    if (lowerName.includes("dm") || lowerName.includes("direct message")) {
        return "dm";
    } else if (lowerName.includes("email")) {
        return "email";
    } else if (lowerName.includes("research")) {
        return "research";
    }
    return "other";
}

// Convert API response to our internal format
function convertApiGroupsToCategories(groups: ApiPromptGroup[]): PromptCategory[] {
    return groups.map((group) => {
        const type = getCategoryType(group.promptTypeName);

        const prompts: PromptTemplate[] = group.prompts
            .map((p: ApiPrompt) => ({
                id: p.id,
                name: p.name,
                tags: p.industry ? [p.industry] : [],
                content: p.promptText || "",
                categoryId: group.promptTypeId,
                description: "",
                industry: p.industry,
                showSequence: p.showSequence,
                isAccessibleOrgWide: p.isAccessibleOrgWide,
                promptTypeId: p.promptTypeId,
                promptTypeName: p.promptTypeName,
                isFavourite: p.isFavourite ?? false,
                canDelete: p.canDelete ?? true,
            }))
            .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));

        return {
            id: group.promptTypeId,
            name: group.promptTypeName,
            type,
            prompts,
            showSequence: group.showSequence,
        };
    }).sort((a, b) => (a.showSequence || 0) - (b.showSequence || 0));
}

export function PromptsPageView() {
    const [categories, setCategories] = useState<PromptCategory[]>([]);
    const [selectedPrompt, setSelectedPrompt] = useState<PromptTemplate | null>(null);
    const [editorContent, setEditorContent] = useState<string>("");
    const [variables] = useState<PromptVariable[]>(DEFAULT_VARIABLES);
    const [versions, setVersions] = useState<PromptVersion[]>([]);
    const [history, setHistory] = useState<PromptHistoryEntry[]>([]);
    const [rawHistory, setRawHistory] = useState<ApiPromptHistoryEntry[]>([]);
    const [searchValue, setSearchValue] = useState("");
    const [showPreview, setShowPreview] = useState(false);
    const [showSaveModal, setShowSaveModal] = useState(false);
    const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingVersions, setIsLoadingVersions] = useState(false);
    const [isLoadingHistory, setIsLoadingHistory] = useState(false);
    const [isMakingLive, setIsMakingLive] = useState(false);
    const [isMakingAccessible, setIsMakingAccessible] = useState(false);

    const [favouriteLoadingByPromptId, setFavouriteLoadingByPromptId] = useState<Record<string, boolean>>({});

    // Create mode state
    const [isCreating, setIsCreating] = useState(false);
    const [createCategoryId, setCreateCategoryId] = useState<string | null>(null);
    const [createCategoryName, setCreateCategoryName] = useState<string>("");

    // Delete mode state
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deletePromptId, setDeletePromptId] = useState<string | null>(null);
    const [deletePromptName, setDeletePromptName] = useState<string>("");
    const [isDeleting, setIsDeleting] = useState(false);

    const editorRef = useRef<HTMLTextAreaElement>(null);
    const { toast } = useToast();
    const [searchParams, setSearchParams] = useSearchParams();

    // Get prompt ID from URL
    const urlPromptId = searchParams.get("id");

    const doesPromptExistInCategories = useCallback((promptId: string | null | undefined) => {
        if (!promptId) return false;
        return categories.some((cat) => cat.prompts.some((p) => p.id === promptId));
    }, [categories]);

    const findPromptInCategories = useCallback((promptId: string | null | undefined): PromptTemplate | null => {
        if (!promptId) return null;
        for (const cat of categories) {
            const found = cat.prompts.find((p) => p.id === promptId);
            if (found) return found;
        }
        return null;
    }, [categories]);

    // Fetch prompts from API
    const fetchPrompts = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await getPrompts();
            const categorized = convertApiGroupsToCategories(data.promptGroups || []);
            setCategories(categorized);
        } catch (error) {
            console.error("Failed to fetch prompts:", error);
            toast({
                title: "Error",
                description: getUserReadablePromptError(error, "Failed to load prompts. Please try again."),
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    }, [toast]);

    const setPromptFavourite = async (promptId: string, isFavourite: boolean) => {
        const authToken = localStorage.getItem("authToken") || "";
        if (!authToken) {
            throw new ApiError("No auth token found", { code: "AUTH_MISSING" });
        }

        const response = await fetch(`${API_BASE_URL}/BA0C4881`, {
            method: "POST",
            headers: {
                accept: "*/*",
                "Content-Type": "application/json",
                authToken,
            },
            body: JSON.stringify({
                promptId,
                isFavourite,
            }),
        });

        if (!response.ok) {
            let msg = `Failed to update favourite`;
            try {
                const raw = (await response.clone().json()) as unknown;
                if (raw && typeof raw === "object") {
                    const obj = raw as Record<string, unknown>;
                    const message = typeof obj.message === "string" ? obj.message : undefined;
                    const error = typeof obj.error === "string" ? obj.error : undefined;
                    const title = typeof obj.title === "string" ? obj.title : undefined;
                    msg = error || message || title || msg;
                }
            } catch {
                // ignore
            }
            throw new ApiError(msg, { status: response.status });
        }
    };

    const insertTokenWithSpacing = (
        base: string,
        token: string,
        start: number,
        end: number
    ): { nextContent: string; nextCursor: number } => {
        const beforeChar = start > 0 ? base[start - 1] : "";
        const afterChar = end < base.length ? base[end] : "";

        const needsLeadingSpace = start > 0 && !/\s/.test(beforeChar);
        const needsTrailingSpace = end === base.length ? true : !/\s/.test(afterChar);

        const insertText = `${needsLeadingSpace ? " " : ""}${token}${needsTrailingSpace ? " " : ""}`;
        const nextContent = base.slice(0, start) + insertText + base.slice(end);

        return {
            nextContent,
            nextCursor: start + insertText.length,
        };
    };

    const handleTogglePromptFavourite = async (promptId: string, isFavourite: boolean) => {
        setFavouriteLoadingByPromptId((prev) => ({ ...prev, [promptId]: true }));

        let prevFavourite = false;
        setCategories((prev) =>
            prev.map((cat) => ({
                ...cat,
                prompts: cat.prompts.map((p) => {
                    if (p.id !== promptId) return p;
                    prevFavourite = !!p.isFavourite;
                    return { ...p, isFavourite };
                }),
            }))
        );

        setSelectedPrompt((prev) => (prev && prev.id === promptId ? { ...prev, isFavourite } : prev));

        try {
            await setPromptFavourite(promptId, isFavourite);
        } catch (error) {
            console.error("Error updating prompt favourite:", error);

            setCategories((prev) =>
                prev.map((cat) => ({
                    ...cat,
                    prompts: cat.prompts.map((p) => (p.id === promptId ? { ...p, isFavourite: prevFavourite } : p)),
                }))
            );
            setSelectedPrompt((prev) => (prev && prev.id === promptId ? { ...prev, isFavourite: prevFavourite } : prev));

            toast({
                title: "Error",
                description: getUserReadablePromptError(error, "Failed to update favourite."),
                variant: "destructive",
            });
        } finally {
            setFavouriteLoadingByPromptId((prev) => ({ ...prev, [promptId]: false }));
        }
    };

    useEffect(() => {
        fetchPrompts();
    }, [fetchPrompts]);

    // Keep selectedPrompt synced with latest categories data.
    // This prevents stale/out-of-date prompt objects (and ids) from being used during save.
    useEffect(() => {
        if (!selectedPrompt?.id) return;
        const latest = findPromptInCategories(selectedPrompt.id);
        if (latest) {
            // Preserve editor content; just ensure metadata/id are current.
            setSelectedPrompt((prev) => (prev && prev.id === latest.id ? { ...latest, content: prev.content } : prev));
            return;
        }

        // If it no longer exists in the latest list but URL id does, recover to URL selection.
        const fromUrl = findPromptInCategories(urlPromptId);
        if (fromUrl) {
            setSelectedPrompt(fromUrl);
            return;
        }
    }, [categories, selectedPrompt?.id, urlPromptId, findPromptInCategories]);

    // Load prompt from URL when categories are loaded
    useEffect(() => {
        const loadPromptFromUrl = async () => {
            if (urlPromptId && categories.length > 0 && !selectedPrompt) {
                // First try to find in loaded categories
                for (const category of categories) {
                    const found = category.prompts.find(p => p.id === urlPromptId);
                    if (found) {
                        setSelectedPrompt(found);
                        setEditorContent(found.content);
                        setVersions([
                            { version: "1.0", author: "System", timestamp: "Current", isLive: true, content: found.content },
                        ]);
                        setHistory([]);
                        setSelectedVersion("1.0");
                        return;
                    }
                }

                // If not found in categories, fetch from API
                try {
                    const promptData = await getPromptById(urlPromptId);
                    if (promptData) {
                        const template: PromptTemplate = {
                            id: promptData.id,
                            name: promptData.name,
                            tags: promptData.industry ? [promptData.industry] : [],
                            content: promptData.promptText || "",
                            categoryId: promptData.promptTypeId || "",
                            industry: promptData.industry,
                            isAccessibleOrgWide: promptData.isAccessibleOrgWide,
                            isFavourite: (promptData as ApiPrompt).isFavourite ?? false,
                            canDelete: (promptData as ApiPrompt).canDelete ?? true,
                        };
                        setSelectedPrompt(template);
                        setEditorContent(template.content);
                    }
                } catch (error) {
                    console.error("Failed to load prompt from URL:", error);
                    toast({
                        title: "Error",
                        description: getUserReadablePromptError(error, "Failed to load that prompt."),
                        variant: "destructive",
                    });
                }
            }
        };

        loadPromptFromUrl();
    }, [urlPromptId, categories, selectedPrompt]);

    useEffect(() => {
        if (!selectedPrompt) {
            setShowPreview(false);
            setShowSaveModal(false);
        }
    }, [selectedPrompt]);

    const fetchVersionsAndHistory = useCallback(async (promptId: string, options?: { preferLatest?: boolean }) => {
        setIsLoadingVersions(true);
        setIsLoadingHistory(true);
        try {
            const [apiVersions, apiHistory] = await Promise.all([
                getPromptVersions(promptId),
                getPromptHistory(promptId),
            ]);

            const uiVersions = mapApiVersionsToUi(apiVersions);
            const sortedVersions = [...uiVersions].sort(
                (a, b) => getPromptVersionNumber(b.version) - getPromptVersionNumber(a.version)
            );
            setVersions(sortedVersions);

            let nextSelectedVersion: string | null = null;
            if (sortedVersions.length === 0) {
                nextSelectedVersion = null;
            } else if (options?.preferLatest) {
                const latest = sortedVersions.reduce((acc, cur) => {
                    return getPromptVersionNumber(cur.version) >= getPromptVersionNumber(acc.version) ? cur : acc;
                }, sortedVersions[0]);
                nextSelectedVersion = latest.version;
            } else if (selectedVersion && sortedVersions.some((v) => v.version === selectedVersion)) {
                nextSelectedVersion = selectedVersion;
            } else {
                const live = sortedVersions.find((v) => v.isLive);
                nextSelectedVersion = live?.version ?? sortedVersions[0].version;
            }

            setSelectedVersion(nextSelectedVersion);

            setRawHistory(apiHistory);
            setHistory(mapApiHistoryToUi(apiHistory));

            return { versions: sortedVersions, selectedVersion: nextSelectedVersion };
        } catch (error) {
            console.error("Failed to fetch prompt versions/history:", error);
            setVersions([]);
            setRawHistory([]);
            setHistory([]);
            toast({
                title: "Error",
                description: getUserReadablePromptError(error, "Failed to load version history."),
                variant: "destructive",
            });
            return { versions: [], selectedVersion: null };
        } finally {
            setIsLoadingVersions(false);
            setIsLoadingHistory(false);
        }
    }, [selectedVersion]);

    useEffect(() => {
        if (!selectedPrompt?.id) return;
        fetchVersionsAndHistory(selectedPrompt.id);
    }, [selectedPrompt?.id, fetchVersionsAndHistory]);

    const handleSelectPrompt = (prompt: PromptTemplate) => {
        // Exit create mode if active
        setIsCreating(false);
        setCreateCategoryId(null);

        setSelectedPrompt(prompt);
        setEditorContent(prompt.content);

        // Update URL with prompt ID
        setSearchParams({ id: prompt.id });

        setVersions([]);
        setRawHistory([]);
        setHistory([]);
        setSelectedVersion(null);
    };

    const handleAddPrompt = (categoryId: string) => {
        // Find category name
        const category = categories.find(c => c.id === categoryId);

        // Enter create mode instead of immediately creating
        setIsCreating(true);
        setCreateCategoryId(categoryId);
        setCreateCategoryName(category?.name || "");

        // Clear selected prompt
        setSelectedPrompt(null);
        setEditorContent("");
    };

    const handleCreatePrompt = async (data: {
        name: string;
        description: string;
        promptText: string;
        tags: string;
        subject?: string;
        citations?: string;
        emailTypeId?: string;
        industryId?: string;
        industry?: string;
    }) => {
        setIsSaving(true);
        try {
            const newPrompt = await createPrompt({
                Name: data.name,
                PromptText: data.promptText,
                Tags: data.tags,
                Description: data.description,
                PromptTypeId: createCategoryId || undefined,
                Subject: data.subject,
                Citations: data.citations,
                EmailTypeId: data.emailTypeId,
                IndustryId: data.industryId,
                Industry: data.industry,
            });

            toast({
                title: "Success",
                description: "New prompt created successfully.",
            });

            // Exit create mode
            setIsCreating(false);
            setCreateCategoryId(null);

            // Refresh prompts list
            await fetchPrompts();

            // Select the new prompt
            const template: PromptTemplate = {
                id: newPrompt.id,
                name: newPrompt.name,
                tags: newPrompt.industry ? [newPrompt.industry] : [],
                content: newPrompt.promptText || "",
                categoryId: createCategoryId || "",
            };
            handleSelectPrompt(template);
        } catch (error) {
            console.error("Failed to create prompt:", error);
            toast({
                title: "Error",
                description: getUserReadablePromptError(error, "Failed to create prompt. Please try again."),
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancelCreate = () => {
        setIsCreating(false);
        setCreateCategoryId(null);
        setCreateCategoryName("");
    };

    const handleSave = () => {
        setShowSaveModal(true);
    };

    const handleSaveConfirm = async (note: string) => {
        if (!selectedPrompt) return;

        // Validate the id we're about to send to the server.
        // We should never attempt to update a prompt that isn't present in our latest list.
        let promptIdToUpdate = selectedPrompt.id;

        if (!doesPromptExistInCategories(promptIdToUpdate)) {
            const recovered = findPromptInCategories(urlPromptId);
            if (recovered?.id && doesPromptExistInCategories(recovered.id)) {
                promptIdToUpdate = recovered.id;
                setSelectedPrompt(recovered);
                setSearchParams({ id: recovered.id });
            } else {
                console.error("[Prompts] Invalid prompt id during save:", {
                    selectedPromptId: selectedPrompt.id,
                    urlPromptId,
                });
                toast({
                    title: "Error",
                    description: "This prompt is no longer available. Please reselect it from the list and try again.",
                    variant: "destructive",
                });
                setShowSaveModal(false);
                return;
            }
        }

        setIsSaving(true);
        try {
            await updatePrompt({
                Id: promptIdToUpdate,
                PromptTypeId: selectedPrompt.promptTypeId || selectedPrompt.categoryId,
                Name: selectedPrompt.name,
                PromptText: editorContent,
                Tags: selectedPrompt.tags.join(","),
                Description: selectedPrompt.description,
                Note: note,
                Industry: selectedPrompt.industry,
                IsAccessibleOrgWide: selectedPrompt.isAccessibleOrgWide,
            });

            // Add to history
            const newHistoryEntry: PromptHistoryEntry = {
                author: "You",
                action: "saved changes",
                note: note || undefined,
                timestamp: "Just now",
                content: editorContent,
            };
            setHistory([newHistoryEntry, ...history]);

            toast({
                title: "Success",
                description: "Prompt saved successfully.",
            });

            // Refresh prompts list
            await fetchPrompts();

            const refresh = await fetchVersionsAndHistory(promptIdToUpdate, { preferLatest: true });
            const selected = refresh.versions.find((v) => v.version === refresh.selectedVersion);
            if (selected?.promptVersionId) {
                try {
                    const promptData = await getPromptBySelectedVersion({
                        PromptId: promptIdToUpdate,
                        PromptVersionId: selected.promptVersionId,
                    });
                    if (promptData) {
                        setEditorContent(promptData.promptText || "");
                    }
                } catch (e) {
                    console.error("Failed to load latest saved version:", e);
                }
            }
        } catch (error) {
            console.error("Failed to save prompt:", error);
            toast({
                title: "Error",
                description: getUserReadablePromptError(error, "Failed to save prompt. Please try again."),
                variant: "destructive",
            });
        } finally {
            setIsSaving(false);
            setShowSaveModal(false);
        }
    };

    const handlePreview = () => {
        setShowPreview(true);
    };

    const handleMakeDefault = async () => {
        if (!selectedPrompt) return;
        const liveVersion = versions.find((v) => v.isLive);
        const selected = versions.find((v) => v.version === selectedVersion);
        const versionToMakeLive = selected || liveVersion;

        if (!versionToMakeLive?.promptVersionId) {
            toast({
                title: "Error",
                description: "No prompt version available to make live.",
                variant: "destructive",
            });
            return;
        }

        setIsMakingLive(true);
        try {
            await makeLivePrompt({
                PromptId: selectedPrompt.id,
                PromptVersionId: versionToMakeLive.promptVersionId,
            });

            toast({
                title: "Success",
                description: "Prompt version is now live.",
            });

            // Keep UI in sync: set the current selection to the now-live version
            setSelectedVersion(versionToMakeLive.version);
            await fetchVersionsAndHistory(selectedPrompt.id);
        } catch (error) {
            console.error("Failed to make prompt live:", error);
            toast({
                title: "Error",
                description: getUserReadablePromptError(error, "Failed to make prompt live. Please try again."),
                variant: "destructive",
            });
        } finally {
            setIsMakingLive(false);
        }
    };

    const handleMakeAccessible = async () => {
        if (!selectedPrompt) return;

        setIsMakingAccessible(true);
        try {
            // Toggle behavior:
            // - If not currently org-wide -> set org-wide (existing endpoint)
            // - If currently org-wide -> undo (POST /7B1C9D2E)
            if (selectedPrompt.isAccessibleOrgWide) {
                await undoSetPromptAccessibleOrgWide({
                    PromptId: selectedPrompt.id,
                });

                toast({
                    title: "Success",
                    description: "Prompt is no longer accessible org-wide.",
                });

                // Optimistically update UI
                setSelectedPrompt((prev) => (prev ? { ...prev, isAccessibleOrgWide: false } : prev));
                setCategories((prev) =>
                    prev.map((cat) => ({
                        ...cat,
                        prompts: cat.prompts.map((p) =>
                            p.id === selectedPrompt.id ? { ...p, isAccessibleOrgWide: false } : p
                        ),
                    }))
                );
            } else {
                await setPromptAccessibleOrgWide({
                    PromptId: selectedPrompt.id,
                    IsAccessibleOrgWide: true,
                });

                toast({
                    title: "Success",
                    description: "Prompt is now accessible org-wide.",
                });

                // Optimistically update UI
                setSelectedPrompt((prev) => (prev ? { ...prev, isAccessibleOrgWide: true } : prev));
                setCategories((prev) =>
                    prev.map((cat) => ({
                        ...cat,
                        prompts: cat.prompts.map((p) =>
                            p.id === selectedPrompt.id ? { ...p, isAccessibleOrgWide: true } : p
                        ),
                    }))
                );
            }

            // Ensure eventual consistency
            await fetchPrompts();
        } catch (error) {
            console.error("Failed to set prompt accessible org-wide:", error);
            toast({
                title: "Error",
                description: getUserReadablePromptError(error, "Failed to update prompt. Please try again."),
                variant: "destructive",
            });
        } finally {
            setIsMakingAccessible(false);
        }
    };

    const handleVersionSelect = async (version: PromptVersion) => {
        if (!selectedPrompt) return;
        if (!version.promptVersionId) {
            setSelectedVersion(version.version);
            return;
        }

        setSelectedVersion(version.version);
        try {
            const promptData = await getPromptBySelectedVersion({
                PromptId: selectedPrompt.id,
                PromptVersionId: version.promptVersionId,
            });

            if (promptData) {
                setEditorContent(promptData.promptText || "");
            }
        } catch (error) {
            console.error("Failed to fetch prompt by version:", error);
            toast({
                title: "Error",
                description: getUserReadablePromptError(error, "Failed to load selected version. Please try again."),
                variant: "destructive",
            });
        }
    };

    const handleHistorySelect = async (entry: PromptHistoryEntry) => {
        if (!selectedPrompt?.id) {
            setEditorContent(entry.content);
            return;
        }

        const match = (rawHistory || []).find((h) => {
            const mappedAction = h.actionHappened || h.action || "updated";
            const mappedTimestamp = formatTimestamp(h.timestamp || h.createdDate);
            return (
                mappedAction === entry.action &&
                mappedTimestamp === entry.timestamp &&
                (h.note || undefined) === entry.note
            );
        });

        const versionId = match?.promptVersionId;
        if (!versionId || versionId === "00000000-0000-0000-0000-000000000000") {
            setEditorContent(entry.content);
            return;
        }

        try {
            const promptData = await getPromptBySelectedVersion({
                PromptId: selectedPrompt.id,
                PromptVersionId: versionId,
            });

            if (promptData) {
                setEditorContent(promptData.promptText || "");
            }
        } catch (error) {
            console.error("Failed to load prompt from history:", error);
            toast({
                title: "Error",
                description: getUserReadablePromptError(error, "Failed to load history entry. Please try again."),
                variant: "destructive",
            });
        }
    };

    const handleVariableInsert = (variableName: string) => {
        const variable = `{{${variableName}}}`;
        const textarea = editorRef.current;

        if (textarea) {
            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const { nextContent, nextCursor } = insertTokenWithSpacing(editorContent, variable, start, end);
            setEditorContent(nextContent);

            setTimeout(() => {
                textarea.focus();
                textarea.setSelectionRange(nextCursor, nextCursor);
            }, 0);
        } else {
            const { nextContent } = insertTokenWithSpacing(editorContent, variable, editorContent.length, editorContent.length);
            setEditorContent(nextContent);
        }
    };

    const handleVariableDrop = (variable: string, cursorPosition: number) => {
        // variable already includes {{}} braces from drag data
        const { nextContent, nextCursor } = insertTokenWithSpacing(editorContent, variable, cursorPosition, cursorPosition);
        setEditorContent(nextContent);

        const textarea = editorRef.current;
        if (textarea) {
            setTimeout(() => {
                textarea.focus();
                textarea.setSelectionRange(nextCursor, nextCursor);
            }, 0);
        }
    };

    // Show delete confirmation modal
    const handleDeletePrompt = (promptId: string) => {
        // Find the prompt name for the modal
        let promptName = "";
        for (const category of categories) {
            const found = category.prompts.find(p => p.id === promptId);
            if (found) {
                promptName = found.name;
                break;
            }
        }

        setDeletePromptId(promptId);
        setDeletePromptName(promptName);
        setShowDeleteModal(true);
    };

    // Confirm delete and call API
    const handleDeleteConfirm = async () => {
        if (!deletePromptId) return;

        setIsDeleting(true);
        try {
            await deletePrompt(deletePromptId);
            toast({
                title: "Success",
                description: "Prompt deleted successfully.",
            });

            if (selectedPrompt?.id === deletePromptId) {
                setSelectedPrompt(null);
                setEditorContent("");
            }

            await fetchPrompts();
        } catch (error) {
            console.error("Failed to delete prompt:", error);
            toast({
                title: "Error",
                description: "Failed to delete prompt. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsDeleting(false);
            setShowDeleteModal(false);
            setDeletePromptId(null);
            setDeletePromptName("");
        }
    };

    const handleDeleteCancel = () => {
        setShowDeleteModal(false);
        setDeletePromptId(null);
        setDeletePromptName("");
    };

    return (
        <div className="flex h-full w-full bg-gradient-to-br from-teams via-teams to-teams-hover/20">
            {/* Left Sidebar - Prompt Categories */}
            <PromptCategorySidebar
                categories={categories}
                selectedPromptId={selectedPrompt?.id || null}
                searchValue={searchValue}
                onSearchChange={setSearchValue}
                onSelectPrompt={handleSelectPrompt}
                onAddPrompt={handleAddPrompt}
                onDeletePrompt={handleDeletePrompt}
                onToggleFavourite={handleTogglePromptFavourite}
                favouriteLoadingByPromptId={favouriteLoadingByPromptId}
                isLoading={isLoading}
            />

            {/* Center - Editor Panel or Create Form */}
            {isCreating ? (
                <CreatePromptForm
                    categoryId={createCategoryId || ""}
                    categoryName={createCategoryName}
                    variables={variables}
                    onSave={handleCreatePrompt}
                    onCancel={handleCancelCreate}
                    isSaving={isSaving}
                />
            ) : selectedPrompt ? (
                <PromptEditorPanel
                    ref={editorRef}
                    content={editorContent}
                    onChange={setEditorContent}
                    onSave={handleSave}
                    onPreview={handlePreview}
                    onMakeDefault={handleMakeDefault}
                    isMakeDefaultDisabled={!!versions.find((v) => v.version === selectedVersion)?.isLive}
                    onMakeAccessible={handleMakeAccessible}
                    selectedPrompt={selectedPrompt}
                    onVariableDrop={handleVariableDrop}
                    isSaving={isSaving || isMakingLive || isMakingAccessible}
                    onToggleFavourite={handleTogglePromptFavourite}
                    isFavouriteLoading={!!(selectedPrompt?.id && favouriteLoadingByPromptId[selectedPrompt.id])}
                />
            ) : (
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center px-6 max-w-md">
                        <h3 className="text-lg font-semibold text-foreground mb-2">Select a prompt</h3>
                        <p className="text-sm text-muted-foreground">Choose a prompt from the list to view and edit its details.</p>
                    </div>
                </div>
            )}

            {selectedPrompt && !isCreating && (
                <>
                    <VariablesPanel
                        variables={variables}
                        onVariableClick={handleVariableInsert}
                    />

                    <div className="w-72 flex flex-col border-l border-teams-divider bg-teams/80 backdrop-blur-sm">
                        <VersionsPanel
                            versions={versions}
                            selectedVersion={selectedVersion}
                            onVersionSelect={handleVersionSelect}
                        />
                        <HistoryPanel
                            history={history}
                            onHistorySelect={handleHistorySelect}
                        />
                    </div>

                    {showPreview && (
                        <PreviewModal
                            content={editorContent}
                            variables={variables}
                            promptTypeId={selectedPrompt?.promptTypeId}
                            promptTypeName={selectedPrompt?.promptTypeName}
                            onClose={() => setShowPreview(false)}
                        />
                    )}

                    {showSaveModal && (
                        <SaveModal
                            onSave={handleSaveConfirm}
                            onCancel={() => setShowSaveModal(false)}
                            isSaving={isSaving}
                        />
                    )}
                </>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <DeleteConfirmModal
                    promptName={deletePromptName}
                    onConfirm={handleDeleteConfirm}
                    onCancel={handleDeleteCancel}
                    isDeleting={isDeleting}
                />
            )}
        </div>
    );
}

export default PromptsPageView;
