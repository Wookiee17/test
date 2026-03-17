import { useState, useRef, useEffect } from "react";
import { Loader2, Mail, Copy, Check, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Person_enrichment_GoLang_API_BASE_URL } from "@/lib/utils";
import type { DynamicEmailResponse } from "@/types";

interface DynamicEmailCardProps {
  personId?: string;
  contactName?: string;
}

export default function DynamicEmailCard({
  personId,
  contactName,
}: DynamicEmailCardProps) {
  const [prompt, setPrompt] = useState("");
  const [generatedEmail, setGeneratedEmail] = useState<{
    subject: string;
    body: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleGenerate = async () => {
    if (!personId || !prompt.trim()) return;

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
            prompt: prompt.trim(),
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
        <Textarea
          placeholder="Describe the email you want to generate..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="text-xs min-h-[60px] resize-none bg-teams-primary border-teams-border text-teams-foreground"
          disabled={isLoading}
        />

        <Button
          size="sm"
          onClick={handleGenerate}
          disabled={!prompt.trim() || isLoading}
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
          <div className="space-y-3 mt-2">
            <div className="bg-teams-primary rounded-md p-3 border border-teams-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-teams-foreground">
                  Subject:
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-teams-foreground hover:text-teams-foreground hover:bg-teams-hover"
                  onClick={handleCopySubject}
                >
                  {copiedSubject ? (
                    <Check className="h-3 w-3 text-green-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span className="ml-1 text-xs">
                    {copiedSubject ? "Copied!" : "Copy"}
                  </span>
                </Button>
              </div>
              <p className="text-xs text-teams-foreground">
                {generatedEmail.subject}
              </p>
            </div>

            <div className="bg-teams-primary rounded-md p-3 border border-teams-border">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-teams-foreground">
                  Body:
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-teams-foreground hover:text-teams-foreground hover:bg-teams-hover"
                  onClick={handleCopyBody}
                >
                  {copiedBody ? (
                    <Check className="h-3 w-3 text-green-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span className="ml-1 text-xs">
                    {copiedBody ? "Copied!" : "Copy"}
                  </span>
                </Button>
              </div>
              <p className="text-xs text-teams-foreground whitespace-pre-wrap">
                {generatedEmail.body}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
