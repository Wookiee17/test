import { useState, useEffect, useMemo } from "react";
import { Loader2, Mail, Copy, Check } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import CardActions from "@/components/ui/CardActions";
import { API_BASE_URL, GoLang_Person_Url, API_ENDPOINTS } from "@/lib/utils";

interface EmailType {
  id: string;
  name: string;
}

interface DMTemplateItem {
  id: string;
  title: string;
  content: string;
  isConnectTemplate?: boolean;
}

interface EmailContent {
  subject: string;
  body: string;
}

interface EmailTemplatesCardProps {
  contactId?: string;
}

export default function EmailTemplatesCard({
  contactId,
}: EmailTemplatesCardProps) {
  const [emailTypes, setEmailTypes] = useState<EmailType[]>([]);
  const [dmTemplates, setDmTemplates] = useState<DMTemplateItem[]>([]);
  const [selectedEmailType, setSelectedEmailType] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [emailContent, setEmailContent] = useState<EmailContent | null>(null);
  const [loadingTypes, setLoadingTypes] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);

  const filteredTemplates = useMemo(() => {
    return dmTemplates
      .filter((t) => !t.isConnectTemplate)
      .slice()
      .sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  }, [dmTemplates]);

  // Fetch email types (same as Email Personalization)
  useEffect(() => {
    const fetchEmailTypes = async () => {
      setLoadingTypes(true);
      setError(null);
      try {
        const response = await fetch(`${API_BASE_URL}/B681F284`, {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch email types: ${response.status}`);
        }

        const data = (await response.json()) as unknown;
        if (!data || typeof data !== "object") {
          setEmailTypes([]);
          return;
        }

        const model = data as { EmailTypes?: unknown; emailTypes?: unknown };
        const list =
          (Array.isArray(model.EmailTypes) && model.EmailTypes) ||
          (Array.isArray(model.emailTypes) && model.emailTypes) ||
          [];
        setEmailTypes(list as EmailType[]);
      } catch (err) {
        console.error("Error fetching email types:", err);
        setError("Failed to load email types. Please try again later.");
      } finally {
        setLoadingTypes(false);
      }
    };

    fetchEmailTypes();
  }, []);

  // Fetch DM templates once (we will filter to DM Templates only)
  useEffect(() => {
    const fetchDMTemplates = async () => {
      setLoadingTemplates(true);
      setError(null);
      try {
        const response = await fetch(
          `${API_BASE_URL}/${API_ENDPOINTS.GET_DM_TEMPLATES}`,
          {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: localStorage.getItem("authToken") || "",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch DM templates: ${response.status}`);
        }

        const raw = (await response.json()) as unknown;
        const list: unknown[] = Array.isArray(raw)
          ? raw
          : (raw as { data?: unknown })?.data && Array.isArray((raw as { data?: unknown }).data)
            ? ((raw as { data?: unknown }).data as unknown[])
            : [];

        const normalized = list
          .map((it) => {
            if (!it || typeof it !== "object") return null;
            const obj = it as Record<string, unknown>;
            const id = typeof obj.id === "string" ? obj.id : "";
            const title =
              (typeof obj.title === "string" && obj.title) ||
              (typeof obj.name === "string" && obj.name) ||
              "";
            const content = typeof obj.content === "string" ? obj.content : "";
            const isConnectTemplate =
              typeof obj.isConnectTemplate === "boolean"
                ? obj.isConnectTemplate
                : undefined;
            if (!id) return null;
            return { id, title, content, isConnectTemplate } as DMTemplateItem;
          })
          .filter((v): v is DMTemplateItem => !!v);

        setDmTemplates(normalized);
      } catch (err) {
        console.error("Error fetching DM templates:", err);
        setError("Failed to load templates. Please try again later.");
        setDmTemplates([]);
      } finally {
        setLoadingTemplates(false);
      }
    };

    fetchDMTemplates();
  }, []);

  // Fetch email content when template is selected (same generator API as Email Personalization)
  useEffect(() => {
    if (!selectedTemplate || !contactId) {
      setEmailContent(null);
      return;
    }

    const fetchEmailContent = async () => {
      setLoadingContent(true);
      setError(null);
      try {
        const response = await fetch(`${GoLang_Person_Url}/api/v2/EC39D9DD`, {
          method: "POST",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            person_id: contactId,
            new: false,
            template_id: selectedTemplate,
          }),
        });

        const data = await response.json().catch(() => null);

        if (!response.ok) {
          const errorCode = data?.error_code;
          if (response.status === 404 && errorCode === "G010") {
            const fallback = filteredTemplates.find((t) => t.id === selectedTemplate);
            setEmailContent({
              subject: fallback?.title || "",
              body: fallback?.content || "",
            });
            return;
          }

          throw new Error(`Failed to fetch email content: ${response.status}`);
        }

        if (data?.data) {
          setEmailContent({
            subject: data.data.subject || "No subject available",
            body: data.data.body || "No body content available",
          });
        } else {
          throw new Error("No email content data received");
        }
      } catch (err) {
        console.error("Error fetching email content:", err);
        const fallback = filteredTemplates.find((t) => t.id === selectedTemplate);
        if (fallback) {
          setEmailContent({
            subject: fallback.title || "",
            body: fallback.content || "",
          });
        } else {
          setError("Failed to load email content. Please try again later.");
          setEmailContent(null);
        }
      } finally {
        setLoadingContent(false);
      }
    };

    fetchEmailContent();
  }, [selectedTemplate, contactId, filteredTemplates]);

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Email Templates
      </h2>

      {error && <div className="text-red-500 text-sm mb-3">{error}</div>}

      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium mb-1 block text-teams-foreground">
            When
          </label>
          <Select
            disabled={loadingTypes}
            value={selectedEmailType || undefined}
            onValueChange={(value) => {
              setSelectedEmailType(value);
              setSelectedTemplate(null);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue
                placeholder={
                  loadingTypes ? "Loading email types..." : "Select email type"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {emailTypes.map((type) => (
                <SelectItem key={type.id} value={type.id}>
                  {type.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {loadingTypes && (
            <div className="flex items-center mt-2">
              <Loader2 className="w-4 h-4 animate-spin mr-2 text-teams-icon-hover" />
              <span className="text-xs text-teams-foreground">
                Loading email types...
              </span>
            </div>
          )}
          <CardActions cardName="Email Templates" />
        </div>

        {selectedEmailType && (
          <div>
            <label className="text-xs font-medium mb-1 block text-teams-foreground">
              Template
            </label>
            <Select
              disabled={loadingTemplates}
              value={selectedTemplate || undefined}
              onValueChange={setSelectedTemplate}
            >
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={
                    loadingTemplates
                      ? "Loading templates..."
                      : "Select template"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {filteredTemplates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {loadingTemplates && (
              <div className="flex items-center mt-2">
                <Loader2 className="w-4 h-4 animate-spin mr-2 text-teams-icon-hover" />
                <span className="text-xs text-teams-foreground">
                  Loading templates...
                </span>
              </div>
            )}
          </div>
        )}

        {selectedTemplate && (
          <div className="border-t border-teams-border pt-4 mt-4">
            <div className="text-xs text-teams-foreground">
              {filteredTemplates.find((t) => t.id === selectedTemplate)?.title}
            </div>

            {loadingContent ? (
              <div className="flex items-center mt-4">
                <Loader2 className="w-4 h-4 animate-spin mr-2 text-teams-icon-hover" />
                <span className="text-xs text-teams-foreground">
                  Loading email content...
                </span>
              </div>
            ) : emailContent ? (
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

                      const subject = encodeURIComponent(emailContent.subject || "");
                      const body = encodeURIComponent(emailContent.body || "");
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
                            onClick={() => {
                              navigator.clipboard.writeText(emailContent.subject);
                              setCopiedSubject(true);
                              setTimeout(() => setCopiedSubject(false), 2000);
                            }}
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
                    {emailContent.subject}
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
                            onClick={() => {
                              navigator.clipboard.writeText(emailContent.body);
                              setCopiedBody(true);
                              setTimeout(() => setCopiedBody(false), 2000);
                            }}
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
                    {emailContent.body}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-2 p-3 bg-teams-hover rounded text-sm whitespace-pre-wrap">
                {filteredTemplates.find((t) => t.id === selectedTemplate)?.content ||
                  "No content available"}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

