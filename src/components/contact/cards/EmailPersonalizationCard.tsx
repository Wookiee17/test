import { useState, useEffect } from "react";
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
import { API_BASE_URL, GoLang_Person_Url } from "@/lib/utils";

interface EmailType {
  id: string;
  name: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  content: string;
  citations?: string[];
}

interface EmailContent {
  subject: string;
  body: string;
}

interface EmailPersonalizationCardProps {
  contactId?: string;
}

export default function EmailPersonalizationCard({
  contactId,
}: EmailPersonalizationCardProps) {
  const [emailTypes, setEmailTypes] = useState<EmailType[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedEmailType, setSelectedEmailType] = useState<string | null>(
    null
  );
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [emailContent, setEmailContent] = useState<EmailContent | null>(null);
  const [loadingTypes, setLoadingTypes] = useState(false);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedSubject, setCopiedSubject] = useState(false);
  const [copiedBody, setCopiedBody] = useState(false);

  // Fetch email types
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

  // Fetch templates when email type is selected
  useEffect(() => {
    if (!selectedEmailType) {
      setTemplates([]);
      return;
    }

    const fetchTemplates = async () => {
      setLoadingTemplates(true);
      setError(null);
      try {
        const response = await fetch(
          `${API_BASE_URL}/09140C53?emailTypeId=${encodeURIComponent(selectedEmailType)}`,
          {
            method: "GET",
            headers: {
              accept: "application/json",
              authToken: localStorage.getItem("authToken") || "",
            },
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch templates: ${response.status}`);
        }

        const data = (await response.json()) as unknown;
        if (!data || typeof data !== "object") {
          setTemplates([]);
          return;
        }

        const model = data as {
          Templates?: unknown;
          templates?: unknown;
          TemplateIds?: unknown;
          templateIds?: unknown;
        };

        const templatesList =
          (Array.isArray(model.Templates) && model.Templates) ||
          (Array.isArray(model.templates) && model.templates) ||
          null;

        if (templatesList) {
          const normalized = (templatesList as Array<{
            Id?: unknown;
            Name?: unknown;
            id?: unknown;
            name?: unknown;
          }>)
            .map((t) => {
              const id =
                (typeof t.Id === "string" && t.Id) ||
                (typeof t.id === "string" && t.id) ||
                "";
              const name =
                (typeof t.Name === "string" && t.Name) ||
                (typeof t.name === "string" && t.name) ||
                id;
              return {
                id,
                name,
                content: "",
                citations: [],
              };
            })
            .filter((t) => Boolean(t.id));

          setTemplates(normalized);
          return;
        }

        const ids =
          (Array.isArray(model.TemplateIds) && (model.TemplateIds as string[])) ||
          (Array.isArray(model.templateIds) && (model.templateIds as string[])) ||
          [];
        setTemplates(
          ids.map((id) => ({
            id,
            name: id,
            content: "",
            citations: [],
          }))
        );
      } catch (err) {
        console.error("Error fetching templates:", err);
        setError("Failed to load templates. Please try again later.");
      } finally {
        setLoadingTemplates(false);
      }
    };

    fetchTemplates();
  }, [selectedEmailType]);

  // Fetch email content when template is selected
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

        if (!response.ok) {
          throw new Error(`Failed to fetch email content: ${response.status}`);
        }

        const data = await response.json();
        if (data.data) {
          setEmailContent({
            subject: data.data.subject || "No subject available",
            body: data.data.body || "No body content available",
          });
        } else {
          throw new Error("No email content data received");
        }
      } catch (err) {
        console.error("Error fetching email content:", err);
        setError("Failed to load email content. Please try again later.");
        setEmailContent(null);
      } finally {
        setLoadingContent(false);
      }
    };

    fetchEmailContent();
  }, [selectedTemplate, contactId]);

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <h2 className="text-xs font-semibold mb-3 text-teams-foreground">
        Email Personalization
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
          <CardActions cardName="Email Personalization" />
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
                {templates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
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
            {/* <h3 className="text-xs font-medium mb-2">Selected Template</h3> */}
            <div className="text-xs text-teams-foreground">
              {templates.find((t) => t.id === selectedTemplate)?.name}
            </div>

            {/* Citations */}
            {templates.find((t) => t.id === selectedTemplate)?.citations
              ?.length > 0 && (
              <div className="mt-3">
                <div className="flex items-center gap-2">
                  {/* <h4 className="text-xs font-medium text-teams-foreground/70">Sources:</h4> */}
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {templates
                      .find((t) => t.id === selectedTemplate)
                      ?.citations?.map((citation, index) => (
                        <a
                          key={index}
                          href={citation}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs whitespace-nowrap inline-flex items-center gap-1 text-teams-accent hover:bg-teams-accent/10 transition-colors border border-teams-accent/30 px-2 py-1 rounded-md"
                          title="Open source in new tab"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                            <polyline points="15 3 21 3 21 9" />
                            <line x1="10" y1="14" x2="21" y2="3" />
                          </svg>
                          Source {index + 1}
                        </a>
                      ))}
                  </div>
                </div>
              </div>
            )}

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
                      console.log("Open in Email button clicked!");

                      const subject = encodeURIComponent(
                        emailContent.subject || ""
                      );
                      const body = encodeURIComponent(emailContent.body || "");
                      const mailto = `mailto:?subject=${subject}&body=${body}`;
                      console.log("Generated mailto:", mailto);

                      // Use top-level window location to avoid browser interference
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
                              navigator.clipboard.writeText(
                                emailContent.subject
                              );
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
                {templates.find((t) => t.id === selectedTemplate)?.content ||
                  "No content available"}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

