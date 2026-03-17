import { useState, useRef, useEffect, useCallback } from "react";
import { Loader2, Mail, Copy, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { API_BASE_URL, Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";
import type { DynamicEmailResponse } from "@/types";

interface EmailPromptOption {
  id: string;
  name: string;
  prompt: string;
  version?: number;
}

interface DynamicEmailCardProps {
  personId?: string;
  contactName?: string;
}

export default function DynamicEmailCard({
  personId,
  contactName,
}: DynamicEmailCardProps) {
  const [prompts, setPrompts] = useState<EmailPromptOption[]>([]);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);
  const [loadingPrompts, setLoadingPrompts] = useState(false);
  const [promptsError, setPromptsError] = useState<string | null>(null);
  const [generatedEmail, setGeneratedEmail] = useState<{
    subject: string;
    body: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchPrompts = useCallback(async () => {
    setLoadingPrompts(true);
    setPromptsError(null);
    try {
      const response = await fetch(`${API_BASE_URL}/F3A82C1D`, {
        method: "GET",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch prompts: ${response.status}`);
      }
      const data = (await response.json()) as unknown;
      if (!data || typeof data !== "object") {
        setPrompts([]);
        return;
      }
      const model = data as {
        Prompts?: unknown;
        prompts?: unknown;
        EmailPrompts?: unknown;
        emailPrompts?: unknown;
      };
      const list =
        (Array.isArray(model.Prompts) && model.Prompts) ||
        (Array.isArray(model.prompts) && model.prompts) ||
        (Array.isArray(model.EmailPrompts) && model.EmailPrompts) ||
        (Array.isArray(model.emailPrompts) && model.emailPrompts) ||
        [];
      const normalized = (list as Array<{
        Id?: unknown; id?: unknown;
        Name?: unknown; name?: unknown;
        Prompt?: unknown; prompt?: unknown;
        PromptText?: unknown; promptText?: unknown;
        Version?: unknown; version?: unknown;
      }>)
        .map((item) => {
          const id =
            (typeof item.Id === "string" && item.Id) ||
            (typeof item.id === "string" && item.id) ||
            "";
          const name =
            (typeof item.Name === "string" && item.Name) ||
            (typeof item.name === "string" && item.name) ||
            id;
          const prompt =
            (typeof item.PromptText === "string" && item.PromptText) ||
            (typeof item.promptText === "string" && item.promptText) ||
            (typeof item.Prompt === "string" && item.Prompt) ||
            (typeof item.prompt === "string" && item.prompt) ||
            "";
          const rawVersion = item.Version ?? item.version;
          const version =
            typeof rawVersion === "number" ? rawVersion :
            typeof rawVersion === "string" && rawVersion ? Number(rawVersion) :
            undefined;
          return { id, name, prompt, version: version != null && !isNaN(version) ? version : undefined };
        })
        .filter((item) => Boolean(item.id));
      setPrompts(normalized);
    } catch (err) {
      console.error("Error fetching prompts:", err);
      setPromptsError("Failed to load prompts. Please try again.");
    } finally {
      setLoadingPrompts(false);
    }
  }, []);

  useEffect(() => {
    fetchPrompts();
  }, [fetchPrompts]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleGenerate = async () => {
    if (!personId || !selectedPrompt) return;

    const promptOption = prompts.find((p) => p.id === selectedPrompt);
    if (!promptOption) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${Person_enrichment_GoLang_API_BASE_URL}/359E695A`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify({
            person_id: personId,
            prompt_name: promptOption.name,
            prompt: promptOption.prompt,
            ...(promptOption.version != null && { prompt_version: promptOption.version }),
          }),
          signal: controller.signal,
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result: DynamicEmailResponse = await response.json();
      setGeneratedEmail(result.data);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === "AbortError") return;
      setError("Failed to generate email. Please try again.");
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  };

  const handleCopySubject = () => {
    if (!generatedEmail) return;
    navigator.clipboard.writeText(generatedEmail.subject);
    setCopiedSubject(true);
    setTimeout(() => setCopiedSubject(false), 2000);
  };

  const handleCopyBody = () => {
    if (!generatedEmail) return;
    navigator.clipboard.writeText(generatedEmail.body);
    setCopiedBody(true);
    setTimeout(() => setCopiedBody(false), 2000);
  };

  if (!personId) {
    return (
      <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Mail className="h-4 w-4 text-teams-icon-hover" />
          <h3 className="text-sm font-semibold text-teams-foreground">
            Dynamic Email
          </h3>
        </div>
        <p className="text-xs text-muted-foreground">
          Enrichment data required to generate emails. Please enrich this
          contact first.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Mail className="h-4 w-4 text-teams-icon-hover" />
        <h3 className="text-sm font-semibold text-teams-foreground">
          Dynamic Email Prompt
        </h3>
      </div>

      <div className="space-y-3">
        <Select
          disabled={loadingPrompts || isLoading || (prompts.length === 0 && !loadingPrompts && !promptsError)}
          value={selectedPrompt || undefined}
          onValueChange={(value) => setSelectedPrompt(value)}
        >
          <SelectTrigger className="w-full">
            <SelectValue
              placeholder={
                loadingPrompts
                  ? "Loading prompts..."
                  : prompts.length === 0 && !promptsError
                  ? "No prompts available"
                  : "Select email prompt"
              }
            />
          </SelectTrigger>
          <SelectContent>
            {prompts.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {loadingPrompts && (
          <div className="flex items-center mt-1">
            <Loader2 className="w-4 h-4 animate-spin mr-2 text-teams-icon-hover" />
            <span className="text-xs text-teams-foreground">
              Loading prompts...
            </span>
          </div>
        )}

        {promptsError && (
          <div className="flex items-center justify-between bg-red-500/10 border border-red-500/20 rounded-md p-2">
            <span className="text-xs text-red-400">{promptsError}</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs text-red-400 hover:text-red-300"
              onClick={fetchPrompts}
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Retry
            </Button>
          </div>
        )}

        <Button
          size="sm"
          onClick={handleGenerate}
          disabled={!selectedPrompt || isLoading}
          className="w-full"
          style={{ backgroundColor: "#444791", color: "#fff" }}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Generating...
            </>
          ) : (
            "Generate Email"
          )}
        </Button>

        {error && (
          <div className="flex items-center justify-between bg-red-500/10 border border-red-500/20 rounded-md p-2">
            <span className="text-xs text-red-400">{error}</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2 text-xs text-red-400 hover:text-red-300"
              onClick={handleGenerate}
            >
              <RefreshCw className="h-3 w-3 mr-1" />
              Retry
            </Button>
          </div>
        )}

        {generatedEmail && (
          <div className="mt-4 space-y-4">
            <div className="flex justify-end">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-teams-foreground hover:text-teams-foreground hover:bg-teams-hover"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const subject = encodeURIComponent(generatedEmail.subject || "");
                  const body = encodeURIComponent(generatedEmail.body || "");
                  const mailto = `mailto:?subject=${subject}&body=${body}`;
                  window.top!.location.href = mailto;
                }}
                title="Open in Mail App"
                aria-label="Open in Mail App"
              >
                <Mail className="h-4 w-4 mr-1" />
                Open in Email
              </Button>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-medium flex items-center">
                  <Mail className="w-4 h-4 mr-2" />
                  Email Subject
                </h4>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-teams-foreground hover:text-teams-foreground hover:bg-teams-hover"
                        onClick={handleCopySubject}
                      >
                        {copiedSubject ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        <span className="ml-1 text-xs">
                          {copiedSubject ? "Copied!" : "Copy"}
                        </span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Copy subject to clipboard</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="p-3 bg-teams-hover rounded text-sm">
                {generatedEmail.subject}
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-xs font-medium">Email Body</h4>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 px-2 text-teams-foreground hover:text-teams-foreground hover:bg-teams-hover"
                        onClick={handleCopyBody}
                      >
                        {copiedBody ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                        <span className="ml-1 text-xs">
                          {copiedBody ? "Copied!" : "Copy"}
                        </span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Copy body to clipboard</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="p-3 bg-teams-hover rounded text-sm whitespace-pre-wrap">
                {generatedEmail.body}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
