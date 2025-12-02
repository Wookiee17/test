import React, { useEffect, useState } from "react";
import { Mail, Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";

interface ContactEmailsCardProps {
  contactEmail?: string;
}

interface RawEmail {
  [key: string]: any;
}

function normalizeEmailResponse(raw: unknown): RawEmail[] {
  if (!raw) return [];

  // Try common wrappers first
  if (Array.isArray(raw)) return raw as RawEmail[];

  const obj = raw as { data?: unknown; emails?: unknown; items?: unknown };

  if (Array.isArray(obj.data)) return obj.data as RawEmail[];
  if (Array.isArray(obj.emails)) return obj.emails as RawEmail[];
  if (Array.isArray(obj.items)) return obj.items as RawEmail[];

  return [];
}

function normalizeAttachmentsResponse(raw: unknown): any[] {
  if (!raw) return [];

  if (Array.isArray(raw)) return raw;

  const obj = raw as { data?: unknown; attachments?: unknown; items?: unknown };

  if (Array.isArray(obj.data)) return obj.data;
  if (Array.isArray(obj.attachments)) return obj.attachments;
  if (Array.isArray(obj.items)) return obj.items;

  // Fallback – wrap single object
  return [obj];
}

function getEmailSubject(email: RawEmail): string {
  return (
    email.subject ||
    email.Subject ||
    email.title ||
    email.Topic ||
    "No subject"
  );
}

function getEmailFrom(email: RawEmail): string {
  return (
    email.from ||
    email.From ||
    email.sender ||
    email.Sender ||
    email.fromEmail ||
    email.fromEmailAddress ||
    ""
  );
}

function getEmailDate(email: RawEmail): string | null {
  const value =
    email.receivedAt ||
    email.receivedDateTime ||
    email.sentAt ||
    email.sentOn ||
    email.createdAt ||
    email.CreatedDate ||
    null;

  if (!value || typeof value !== "string") return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleString();
}

function getEmailProviderIconUrl(email: RawEmail): string | null {
  const providerId =
    email.providerId ||
    email.providerid ||
    email.ProviderId ||
    email.provider?.id;

  if (!providerId || typeof providerId !== "string") return null;

  return `https://wcst01.blob.core.windows.net/provider/${providerId}.png`;
}

export default function ContactEmailsCard({
  contactEmail,
}: ContactEmailsCardProps) {
  const [emails, setEmails] = useState<RawEmail[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attachmentsByEmail, setAttachmentsByEmail] = useState<
    Record<string, { loading: boolean; error: string | null; items: any[] | null }>
  >({});

  useEffect(() => {
    const fetchEmails = async () => {
      if (!contactEmail) {
        setEmails([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const url = `${API_BASE_URL}/F9F0A1B2?contactEmail=${encodeURIComponent(
          contactEmail
        )}&page=1&pageSize=20`;

        const resp = await fetch(url, {
          method: "GET",
          headers: {
            authToken: localStorage.getItem("authToken") || "",
            "Content-Type": "application/json",
          },
        });

        if (!resp.ok) {
          throw new Error(`Failed to fetch emails: ${resp.status}`);
        }

        const raw = await resp.json();
        const normalized = normalizeEmailResponse(raw);
        setEmails(normalized);
      } catch (e) {
        console.error("Error fetching contact emails:", e);
        setError(
          e instanceof Error ? e.message : "Failed to load emails. Please try again."
        );
        setEmails([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEmails();
  }, [contactEmail]);

  const hasEmails = emails && emails.length > 0;

  // Load attachments for a specific email using its id from F9F0A1B2
  const loadAttachments = async (emailKey: string, emailId: string) => {
    if (!emailId) return;

    setAttachmentsByEmail((prev) => ({
      ...prev,
      [emailKey]: {
        loading: true,
        error: null,
        items: prev[emailKey]?.items ?? null,
      },
    }));

    try {
      const url = `${API_BASE_URL}/A3D4C5E6?emailId=${encodeURIComponent(emailId)}`;

      const resp = await fetch(url, {
        method: "GET",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
      });

      if (!resp.ok) {
        throw new Error(`Failed to fetch attachments: ${resp.status}`);
      }

      const raw = await resp.json();
      const items = normalizeAttachmentsResponse(raw);

      setAttachmentsByEmail((prev) => ({
        ...prev,
        [emailKey]: {
          loading: false,
          error: null,
          items,
        },
      }));
    } catch (e) {
      console.error("Error fetching email attachments:", e);
      setAttachmentsByEmail((prev) => ({
        ...prev,
        [emailKey]: {
          loading: false,
          error:
            e instanceof Error
              ? e.message
              : "Failed to load attachments. Please try again.",
          items: [],
        },
      }));
    }
  };

  const downloadAttachment = async (emailId: string, attachment: any) => {
    if (!emailId || !attachment?.id || !attachment?.providerId) return;

    try {
      const url = `${API_BASE_URL}/B7C8D9E0?emailId=${encodeURIComponent(
        emailId
      )}&attachmentId=${encodeURIComponent(
        attachment.id
      )}&providerId=${encodeURIComponent(attachment.providerId)}`;

      const resp = await fetch(url, {
        method: "GET",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
      });

      if (!resp.ok) {
        throw new Error(`Failed to download attachment: ${resp.status}`);
      }

      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = attachment.name || "attachment";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (e) {
      console.error("Error downloading attachment:", e);
    }
  };

  return (
    <div className="bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold flex items-center gap-2 text-teams-foreground">
          <Mail className="w-5 h-5 text-teams-primary" />
          <span>Emails</span>
        </h2>
        <CardActions cardName="Emails" />
      </div>

      {loading && (
        <div className="flex items-center justify-center py-6 text-sm text-teams-foreground-muted">
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          <span>Loading emails...</span>
        </div>
      )}

      {!loading && error && (
        <div className="text-sm text-red-500 py-3">{error}</div>
      )}

      {!loading && !error && !hasEmails && (
        <div className="text-sm text-teams-foreground-muted py-3">
          {contactEmail
            ? "No emails found for this contact yet."
            : "No email address available for this contact."}
        </div>
      )}

      {!loading && !error && hasEmails && (
        <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
          {emails!.map((email, index) => {
            const subject = getEmailSubject(email);
            const from = getEmailFrom(email);
            const dateStr = getEmailDate(email);
            const emailKey = String(email.id ?? index);
            const attachmentState = attachmentsByEmail[emailKey];
            const emailIdForApi = String(email.id ?? "");
            const providerIconUrl = getEmailProviderIconUrl(email);

            return (
              <div
                key={email.id ?? email.microsoft_mail_id ?? index}
                className="p-3 bg-teams-card hover:bg-teams-card-hover transition-colors rounded-md border border-teams-divider"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2 min-w-0">
                    {providerIconUrl && (
                      <img
                        src={providerIconUrl}
                        alt=""
                        className="w-4 h-4 mt-0.5 rounded-sm object-contain flex-shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <h3
                        className="font-medium text-sm text-teams-foreground line-clamp-1"
                        title={subject}
                      >
                        {subject}
                      </h3>
                      {from && (
                        <p
                          className="text-xs text-teams-foreground-muted truncate"
                          title={from}
                        >
                          From: {from}
                        </p>
                      )}
                    </div>
                  </div>
                  {dateStr && (
                    <span className="text-[11px] text-teams-foreground-muted whitespace-nowrap ml-2 flex-shrink-0">
                      {dateStr}
                    </span>
                  )}
                </div>

                {email.hasAttachments && (
                  <div className="mt-2 pt-2 border-t border-teams-divider text-xs text-teams-foreground-muted">
                    {attachmentState?.items && attachmentState.items.length > 0 ? (
                      <div className="space-y-1">
                        <div className="font-medium text-teams-foreground text-xs">
                          Attachments
                        </div>
                        <ul className="space-y-0.5">
                          {attachmentState.items.map((att, idx) => (
                            <li key={att.id ?? idx} className="flex items-center gap-1">
                              <button
                                type="button"
                                className="text-teams-link hover:text-teams-link-hover underline-offset-2 hover:underline text-xs"
                                onClick={() => downloadAttachment(emailIdForApi, att)}
                                title={att.name || `Attachment ${idx + 1}`}
                              >
                                {att.name || `Attachment ${idx + 1}`}
                              </button>
                              {typeof att.size === "number" && (
                                <span className="ml-1 text-[10px] text-muted-foreground whitespace-nowrap">
                                  ({(att.size / 1024).toFixed(1)} KB)
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : attachmentState?.loading ? (
                      <span className="inline-flex items-center">
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                        Loading attachments...
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="text-teams-link hover:text-teams-link-hover underline-offset-2 hover:underline text-xs"
                        onClick={() => loadAttachments(emailKey, emailIdForApi)}
                      >
                        Load attachments
                      </button>
                    )}
                    {attachmentState?.error && (
                      <div className="mt-1 text-red-500">
                        {attachmentState.error}
                      </div>
                    )}
                  </div>
                )}

                {/* Until we know the exact API shape, show a tiny JSON preview for debugging */}
                <details className="mt-2 group text-xs text-teams-foreground-muted">
                  <summary className="cursor-pointer select-none text-teams-link group-hover:text-teams-link-hover">
                    View raw data
                  </summary>
                  <pre className="mt-1 p-2 bg-teams-card text-[10px] rounded overflow-x-auto max-h-32">
                    {JSON.stringify(email, null, 2)}
                  </pre>
                </details>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
