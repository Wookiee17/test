import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  EmailTemplate,
  EmailTemplateVersion,
  EmailTemplateVersionsResponseModel,
  SetEmailTemplateVersionLivePayload,
} from "@/types";
import { useToast } from "@/hooks/use-toast";
import { API_BASE_URL, API_ENDPOINTS, getAppVersionParam } from "@/lib/utils";
import { trackEvent } from "@/utils/analytics";
import {
  clearExpiredEmailTemplatesCache,
  getEmailTemplatesCache,
  saveEmailTemplatesCache,
} from "@/utils/indexedDB";
import { EmailTemplateList } from "./EmailTemplateList";
import { EmailTemplateView } from "./EmailTemplateView";
import { EmailTemplateForm } from "./EmailTemplateForm";

interface EmailTemplateManagerProps {
  selectedMenu: string;
}

export function EmailTemplateManager({ selectedMenu }: EmailTemplateManagerProps) {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { emailTemplateId } = useParams<{ emailTemplateId?: string }>();
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(null);
  const [selectedTemplateVersions, setSelectedTemplateVersions] = useState<EmailTemplateVersion[]>([]);
  const [isVersionsLoading, setIsVersionsLoading] = useState(false);
  const [isMakingLive, setIsMakingLive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<"details" | "add" | "edit">("details");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasInitialLoaded = useRef(false);

  const sortedTemplates = useMemo(() => {
    return templates
      .slice()
      .sort((a, b) => (a?.name || "").localeCompare(b?.name || ""));
  }, [templates]);

  const fetchEmailTemplates = useCallback(async (): Promise<EmailTemplate[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.GET_EMAIL_TEMPLATES}`, {
        method: "GET",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch email templates: ${response.status}`);
      }

      const raw = await response.json();
      const list = (
        Array.isArray(raw)
          ? raw
          : (raw as { emailTemplates?: unknown; EmailTemplates?: unknown; data?: unknown })
            ?.emailTemplates ??
          (raw as { emailTemplates?: unknown; EmailTemplates?: unknown; data?: unknown })
            ?.EmailTemplates ??
          (raw as { emailTemplates?: unknown; EmailTemplates?: unknown; data?: unknown })
            ?.data ??
          []
      ) as EmailTemplate[];
      return Array.isArray(list) ? list : [];
    } catch (error) {
      console.error("Error fetching email templates:", error);
      throw error;
    }
  }, []);

  const fetchEmailTemplateVersions = useCallback(async (emailTemplateId: string): Promise<EmailTemplateVersion[]> => {
    const response = await fetch(
      `${API_BASE_URL}/${API_ENDPOINTS.GET_EMAIL_TEMPLATE_VERSIONS}?emailTemplateId=${encodeURIComponent(
        emailTemplateId
      )}`,
      {
        method: "GET",
        headers: {
          accept: "application/json",
          authToken: localStorage.getItem("authToken") || "",
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch email template versions: ${response.status}`);
    }

    const raw = (await response.json()) as EmailTemplateVersionsResponseModel | unknown;
    if (!raw || typeof raw !== "object") return [];

    const model = raw as EmailTemplateVersionsResponseModel;
    const list = model.emailTemplateVersions ?? model.EmailTemplateVersions ?? [];
    return Array.isArray(list) ? list : [];
  }, []);

  const loadEmailTemplates = useCallback(async () => {
    setIsLoading(true);

    try {
      await clearExpiredEmailTemplatesCache();
    } catch {
      // non-blocking
    }

    try {
      const cached = await getEmailTemplatesCache();
      if (cached && cached.length > 0) {
        setTemplates(cached);
        if (selectedTemplate?.id) {
          const nextSelected = cached.find((t) => t.id === selectedTemplate.id) || null;
          setSelectedTemplate(nextSelected);
        }
      }
    } catch {
      // non-blocking
    }

    try {
      const fresh = await fetchEmailTemplates();
      setTemplates(fresh);

      trackEvent("email_templates_loaded", {
        count: fresh.length,
        source: "network",
        timestamp: new Date().toISOString(),
      });

      try {
        await saveEmailTemplatesCache(fresh);
      } catch {
        // non-blocking
      }

      if (selectedTemplate?.id) {
        const nextSelected = fresh.find((t) => t.id === selectedTemplate.id) || null;
        setSelectedTemplate(nextSelected);
      }
    } catch {
      if (templates.length === 0) {
        toast({
          variant: "destructive",
          title: "Failed to load email templates",
          description: "Please refresh the page or try again later.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, [fetchEmailTemplates, toast]);

  const handleMakeLive = useCallback(
    async (version: EmailTemplateVersion) => {
      if (!version?.emailTemplateId) return;

      setIsMakingLive(true);
      try {
        const payload: SetEmailTemplateVersionLivePayload = {
          EmailTemplateId: version.emailTemplateId,
          VersionNumber: version.versionNumber,
        };

        const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.SET_EMAIL_TEMPLATE_VERSION_LIVE}?${getAppVersionParam()}`, {
          method: "PUT",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Failed to set version live: ${response.status}`);
        }

        toast({
          title: "Version set live",
          description: `v${version.versionNumber} is now live.`,
        });

        trackEvent("email_template_version_set_live", {
          emailTemplateId: version.emailTemplateId,
          versionNumber: version.versionNumber,
          timestamp: new Date().toISOString(),
        });

        // Refresh list (updates LiveVersionNumber) + versions panel
        await loadEmailTemplates();

        try {
          const refreshed = await fetchEmailTemplateVersions(version.emailTemplateId);
          const sorted = refreshed
            .slice()
            .sort((a, b) => (b?.versionNumber ?? 0) - (a?.versionNumber ?? 0));
          setSelectedTemplateVersions(sorted);
        } catch {
          // non-blocking
        }
      } catch (error) {
        console.error("Error setting email template version live:", error);
        toast({
          variant: "destructive",
          title: "Failed to set version live",
          description: "Please try again later.",
        });
      } finally {
        setIsMakingLive(false);
      }
    },
    [fetchEmailTemplateVersions, loadEmailTemplates, toast]
  );

  const handleCreateTemplate = useCallback(
    async (payload: {
      name: string;
      emailTypeId: string;
      subject: string;
      template: string;
      citations: string;
    }) => {
      setIsSubmitting(true);
      try {
        const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.CREATE_EMAIL_TEMPLATE}?${getAppVersionParam()}`, {
          method: "POST",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error(`Failed to create email template: ${response.status}`);
        }

        toast({
          title: "Email Template Created",
          description: `${payload.name} has been created successfully.`,
        });

        trackEvent("email_template_created", {
          name: payload.name,
          emailTypeId: payload.emailTypeId,
          has_citations: payload.citations.length > 0,
          timestamp: new Date().toISOString(),
        });

        await loadEmailTemplates();
        setMode("details");

        // Best-effort: auto-select the newly created template if it appears in the refreshed list.
        setSelectedTemplate((prev) => prev);
      } catch (error) {
        console.error("Error creating email template:", error);
        toast({
          variant: "destructive",
          title: "Failed to create email template",
          description: "Please try again later.",
        });
        throw error;
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadEmailTemplates, toast]
  );

  const handleUpdateTemplate = useCallback(
    async (templateId: string, payload: {
      name: string;
      emailTypeId: string;
      subject: string;
      template: string;
      citations: string;
    }) => {
      setIsSubmitting(true);
      try {
        const updatePayload = {
          id: templateId,
          ...payload,
        };

        const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.UPDATE_EMAIL_TEMPLATE}/${templateId}?${getAppVersionParam()}`, {
          method: "PUT",
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          body: JSON.stringify(updatePayload),
        });

        if (!response.ok) {
          throw new Error(`Failed to update email template: ${response.status}`);
        }

        toast({
          title: "Email Template Updated",
          description: `${payload.name} has been updated successfully.`,
        });

        trackEvent("email_template_updated", {
          id: templateId,
          name: payload.name,
          emailTypeId: payload.emailTypeId,
          timestamp: new Date().toISOString(),
        });

        await loadEmailTemplates();

        // Updating creates a new version; refresh versions pane explicitly
        try {
          setIsVersionsLoading(true);
          const refreshed = await fetchEmailTemplateVersions(templateId);
          const sorted = refreshed
            .slice()
            .sort((a, b) => (b?.versionNumber ?? 0) - (a?.versionNumber ?? 0));
          setSelectedTemplateVersions(sorted);
        } catch {
          // non-blocking
        } finally {
          setIsVersionsLoading(false);
        }

        setMode("details");
      } catch (error) {
        console.error("Error updating email template:", error);
        toast({
          variant: "destructive",
          title: "Failed to update email template",
          description: "Please try again later.",
        });
        throw error;
      } finally {
        setIsSubmitting(false);
      }
    },
    [fetchEmailTemplateVersions, loadEmailTemplates, toast]
  );

  const handleDeleteTemplate = useCallback(
    async (template: EmailTemplate) => {
      setIsSubmitting(true);
      try {
        const response = await fetch(`${API_BASE_URL}/${API_ENDPOINTS.DELETE_EMAIL_TEMPLATE}/${template.id}?${getAppVersionParam()}`, {
          method: "DELETE",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to delete email template: ${response.status}`);
        }

        toast({
          title: "Email Template Deleted",
          description: "The email template has been deleted successfully.",
        });

        trackEvent("email_template_deleted", {
          id: template.id,
          name: template.name,
          timestamp: new Date().toISOString(),
        });

        // Optimistic local update
        setTemplates((prev) => prev.filter((t) => t.id !== template.id));

        if (selectedTemplate?.id === template.id) {
          setSelectedTemplate(null);
          setMode("details");
        }

        // Refresh + persist cache (best-effort)
        await loadEmailTemplates();
      } catch (error) {
        console.error("Error deleting email template:", error);
        toast({
          variant: "destructive",
          title: "Failed to delete email template",
          description: "Please try again later.",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [loadEmailTemplates, selectedTemplate?.id, toast]
  );

  useEffect(() => {
    if (selectedMenu !== "email-templates") return;
    if (hasInitialLoaded.current) return;

    hasInitialLoaded.current = true;
    loadEmailTemplates();
  }, [selectedMenu, loadEmailTemplates]);

  useEffect(() => {
    if (selectedMenu !== "email-templates") return;

    if (!emailTemplateId) {
      setSelectedTemplate(null);
      setMode("details");
      return;
    }

    const existing = templates.find((t) => t.id === emailTemplateId) || null;
    setSelectedTemplate(existing);
    setMode("details");
  }, [emailTemplateId, selectedMenu, templates]);

  useEffect(() => {
    if (selectedMenu !== "email-templates") return;
    if (!selectedTemplate?.id) {
      setSelectedTemplateVersions([]);
      return;
    }

    setIsVersionsLoading(true);
    fetchEmailTemplateVersions(selectedTemplate.id)
      .then((versions) => {
        const sorted = versions
          .slice()
          .sort((a, b) => (b?.versionNumber ?? 0) - (a?.versionNumber ?? 0));
        setSelectedTemplateVersions(sorted);
      })
      .catch((error) => {
        console.error("Error fetching email template versions:", error);
        setSelectedTemplateVersions([]);
      })
      .finally(() => {
        setIsVersionsLoading(false);
      });
  }, [fetchEmailTemplateVersions, selectedMenu, selectedTemplate?.id]);

  return (
    <div className="flex h-full w-full">
      <EmailTemplateList
        selectedTemplate={selectedTemplate}
        templates={sortedTemplates}
        isLoading={isLoading}
        onSelect={(t) => {
          setSelectedTemplate(t);
          setMode("details");
          navigate(`/email-templates/${t.id}`);

          trackEvent("email_template_selected", {
            id: t.id,
            name: t.name,
            timestamp: new Date().toISOString(),
          });
        }}
        onAdd={() => {
          setMode("add");

          trackEvent("email_template_add_clicked", {
            timestamp: new Date().toISOString(),
          });
        }}
        onEdit={(t) => {
          setSelectedTemplate(t);
          setMode("edit");

          trackEvent("email_template_edit_clicked", {
            id: t.id,
            name: t.name,
            timestamp: new Date().toISOString(),
          });
        }}
        onDelete={(t) => {
          handleDeleteTemplate(t);
        }}
      />
      <div className="flex-1 overflow-hidden">
        {mode === "add" ? (
          <EmailTemplateForm
            onClose={() => setMode("details")}
            onSubmit={handleCreateTemplate}
            isLoading={isSubmitting}
          />
        ) : mode === "edit" && selectedTemplate ? (
          <EmailTemplateForm
            onClose={() => setMode("details")}
            onSubmit={(payload) => handleUpdateTemplate(selectedTemplate.id, payload)}
            editingTemplate={selectedTemplate}
            isLoading={isSubmitting}
            versions={selectedTemplateVersions}
            isVersionsLoading={isVersionsLoading}
            onMakeLive={handleMakeLive}
          />
        ) : (
          <EmailTemplateView
            template={selectedTemplate}
            versions={selectedTemplateVersions}
            isVersionsLoading={isVersionsLoading}
            onMakeLive={handleMakeLive}
            onClose={() => {
              setSelectedTemplate(null);
              navigate("/email-templates");
            }}
          />
        )}
      </div>
    </div>
  );
}
