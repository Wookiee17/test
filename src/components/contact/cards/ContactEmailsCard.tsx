import React, { useEffect, useMemo, useState } from "react";
import { Mail, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ContactEmailsCardProps {
  contactEmail?: string;
  contactEmails?: string[];
}

function extractBodyText(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const content = obj.content ?? obj.Content;
    if (typeof content === "string") return content;
  }
  return null;
}

function getEmailBody(email: RawEmail): string | null {
  const rawBody =
    extractBodyText(email.body) ||
    extractBodyText(email.Body) ||
    extractBodyText(email.htmlBody) ||
    extractBodyText(email.HtmlBody) ||
    extractBodyText(email.textBody) ||
    extractBodyText(email.TextBody) ||
    extractBodyText(email.content) ||
    extractBodyText(email.Content) ||
    null;

  if (!rawBody) return null;

  const withoutHtml = rawBody.replace(/<[^>]+>/g, " ");
  const normalized = withoutHtml.replace(/\s+/g, " ").trim();
  return normalized || null;
}

type RawEmail = {
  id?: string | number;
  Id?: string | number;
  microsoft_mail_id?: string | number;
  subject?: string;
  Subject?: string;
  title?: string;
  Topic?: string;
  from?: string;
  From?: string;
  sender?: string;
  Sender?: string;
  fromEmail?: string;
  fromEmailAddress?: string;
  to?: unknown;
  To?: unknown;
  toEmail?: unknown;
  toEmailAddress?: unknown;
  recipients?: unknown;
  Recipients?: unknown;
  receivedAt?: string;
  receivedDateTime?: string;
  ReceivedDateTime?: string;
  sentAt?: string;
  sentOn?: string;
  createdAt?: string;
  CreatedDate?: string;
  bodyPreview?: string;
  BodyPreview?: string;
  Preview?: string;
  preview?: string;
  snippet?: string;
  textBody?: string;
  text?: string;
  body?: string;
  Body?: string;
  htmlBody?: string;
  HtmlBody?: string;
  content?: string;
  Content?: string;
  hasAttachments?: boolean;
  HasAttachments?: boolean;
  providerId?: string;
  providerid?: string;
  ProviderId?: string;
  provider?: { id?: string };
  replies?: RawEmail[];
} & Record<string, unknown>;

function normalizeEmailResponse(raw: unknown): RawEmail[] {
  if (!raw) return [];

  if (Array.isArray(raw)) return raw as RawEmail[];

  const obj = raw as { data?: unknown; emails?: unknown; items?: unknown; Emails?: unknown };

  if (Array.isArray(obj.data)) return obj.data as RawEmail[];
  if (Array.isArray(obj.emails)) return obj.emails as RawEmail[];
  if (Array.isArray(obj.items)) return obj.items as RawEmail[];
  if (Array.isArray(obj.Emails)) return obj.Emails as RawEmail[];

  return [];
}

function normalizeAttachmentsResponse(raw: unknown): EmailAttachment[] {
  if (!raw) return [];

  if (Array.isArray(raw)) return raw as EmailAttachment[];

  const obj = raw as { data?: unknown; attachments?: unknown; items?: unknown };

  if (Array.isArray(obj.data)) return obj.data as EmailAttachment[];
  if (Array.isArray(obj.attachments)) return obj.attachments as EmailAttachment[];
  if (Array.isArray(obj.items)) return obj.items as EmailAttachment[];

  return [obj as EmailAttachment];
}

type EmailAttachment = {
  id?: string | number;
  providerId?: string | number;
  name?: string;
  size?: number;
} & Record<string, unknown>;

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

function getEmailTo(email: RawEmail): string {
  const value =
    email.to ||
    email.To ||
    email.toEmail ||
    email.toEmailAddress ||
    email.recipients ||
    email.Recipients ||
    "";

  if (Array.isArray(value)) {
    return value
      .map((x) => {
        if (typeof x === "string") return x;
        if (x && typeof x === "object") {
          const obj = x as Record<string, unknown>;
          return String(obj.email ?? obj.address ?? obj.Email ?? obj.Address ?? "");
        }
        return "";
      })
      .filter(Boolean)
      .join(", ");
  }

  return typeof value === "string" ? value : "";
}

function getEmailPreview(email: RawEmail): string | null {
  const rawBody =
    extractBodyText(email.bodyPreview) ||
    extractBodyText(email.BodyPreview) ||
    extractBodyText(email.Preview) ||
    extractBodyText(email.preview) ||
    extractBodyText(email.snippet) ||
    extractBodyText(email.textBody) ||
    extractBodyText(email.text) ||
    extractBodyText(email.body) ||
    extractBodyText(email.Body) ||
    extractBodyText(email.content) ||
    null;

  if (!rawBody) return null;

  // Strip basic HTML tags and collapse whitespace
  const withoutHtml = rawBody.replace(/<[^>]+>/g, " ");
  const normalized = withoutHtml.replace(/\s+/g, " ").trim();

  const messageIndex = normalized.indexOf("Message:");
  if (messageIndex !== -1) {
    const afterMessage = normalized
      .slice(messageIndex + "Message:".length)
      .trim();
    const endMarkers = [" Failures:", "Failures:", " ID:", " Data:"];
    let cutIndex = afterMessage.length;
    for (const marker of endMarkers) {
      const idx = afterMessage.indexOf(marker);
      if (idx !== -1 && idx < cutIndex) {
        cutIndex = idx;
      }
    }
    const messageOnly = afterMessage.slice(0, cutIndex).trim();
    if (messageOnly) {
      const maxMessageLength = 220;
      if (messageOnly.length <= maxMessageLength) return messageOnly;
      return messageOnly.slice(0, maxMessageLength).trimEnd() + "â€¦";
    }
  }

  if (!normalized) return null;

  const maxLength = 220;
  if (normalized.length <= maxLength) return normalized;

  return normalized.slice(0, maxLength).trimEnd() + "â€¦";
}

function getEmailDate(email: RawEmail): string | null {
  const value =
    email.receivedAt ||
    email.receivedDateTime ||
    email.ReceivedDateTime ||
    email.sentAt ||
    email.sentOn ||
    email.createdAt ||
    email.CreatedDate ||
    null;

  if (!value || typeof value !== "string") return null;

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const now = new Date();
  const sameYear = date.getFullYear() === now.getFullYear();

  const datePart = date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });

  const timePart = date.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return `${datePart} Â· ${timePart}`;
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

interface EmailThreadItemProps {
  email: RawEmail;
  level: number;
  isRoot: boolean;
  showHeader?: boolean;
  selectedEmailIdForApi: string;
  selectedEmailKey: string | null;
  selectedAttachmentsState: { loading: boolean; error: string | null; items: EmailAttachment[] | null } | null;
  loadAttachments: (emailKey: string, emailId: string) => void;
  downloadAttachment: (emailId: string, attachment: EmailAttachment) => void;
}

function EmailThreadItem({
  email,
  level,
  isRoot,
  showHeader = true,
  selectedEmailIdForApi,
  selectedEmailKey,
  selectedAttachmentsState,
  loadAttachments,
  downloadAttachment,
}: EmailThreadItemProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasReplies = email.replies && Array.isArray(email.replies) && email.replies.length > 0;
  const hasAttachments = !!(email.hasAttachments || email.HasAttachments);

  const marginLeft = level > 0 ? `${level * 2}rem` : "0";
  const borderLeftClass = level > 0 ? "border-l-2 border-teams-border/50 pl-4" : "";

  return (
    <div className={`${borderLeftClass}`} style={{ marginLeft }}>
      <div className="rounded-lg border border-teams-border bg-teams-card p-4 mb-3">
        {showHeader && (
          <>
            {/* Email Header */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                {getEmailProviderIconUrl(email) ? (
                  <img
                    src={getEmailProviderIconUrl(email) as string}
                    alt=""
                    className="w-8 h-8 rounded-md object-contain bg-teams-secondary p-1 border border-teams-border flex-shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-md bg-teams-secondary border border-teams-border flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-teams-primary" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-teams-foreground text-sm">
                      {getEmailFrom(email) || "Unknown Sender"}
                    </span>
                    {getEmailDate(email) && (
                      <span className="text-xs text-teams-foreground-muted">
                        {getEmailDate(email)}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-teams-foreground-muted mt-1">
                    <span className="font-medium">To:</span> {getEmailTo(email) || "Unknown"}
                  </div>
                  {!isRoot && (
                    <div className="text-xs font-medium text-teams-foreground mt-2">
                      {getEmailSubject(email)}
                    </div>
                  )}
                </div>
              </div>
              {hasReplies && (
                <button
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="flex-shrink-0 p-1.5 rounded-md hover:bg-teams-hover transition-colors"
                  title={isExpanded ? "Collapse replies" : "Expand replies"}
                >
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-teams-foreground-muted" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-teams-foreground-muted" />
                  )}
                </button>
              )}
            </div>
          </>
        )}

        {/* Email Body */}
        <div className="text-xs text-teams-foreground whitespace-pre-wrap break-words leading-relaxed">
          {getEmailBody(email) || getEmailPreview(email) || "No content available."}
        </div>

        {/* Attachments */}
        {hasAttachments && isRoot && (
          <div className="mt-4 pt-4 border-t border-teams-border">
            <div className="text-xs font-medium text-teams-foreground-muted mb-2">Attachments</div>
            {selectedAttachmentsState?.items && selectedAttachmentsState.items.length > 0 ? (
              <ul className="space-y-2">
                {selectedAttachmentsState.items.map((att, idx) => (
                  <li key={att.id ?? idx} className="flex items-center justify-between gap-3 p-2 rounded bg-teams-secondary/50 hover:bg-teams-secondary transition-colors">
                    <button
                      type="button"
                      className="text-teams-link hover:text-teams-link-hover underline-offset-2 hover:underline text-sm truncate flex-1 text-left"
                      onClick={() => downloadAttachment(selectedEmailIdForApi, att)}
                      title={att.name || `Attachment ${idx + 1}`}
                    >
                      ðŸ“Ž {att.name || `Attachment ${idx + 1}`}
                    </button>
                    {typeof att.size === "number" && (
                      <span className="text-xs text-teams-foreground-muted whitespace-nowrap">
                        {(att.size / 1024).toFixed(1)} KB
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : selectedAttachmentsState?.loading ? (
              <div className="inline-flex items-center text-sm text-teams-foreground-muted">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Loading attachments...
              </div>
            ) : (
              <button
                type="button"
                className="text-teams-link hover:text-teams-link-hover underline-offset-2 hover:underline text-sm"
                onClick={() => {
                  if (selectedEmailKey) {
                    loadAttachments(selectedEmailKey, selectedEmailIdForApi);
                  }
                }}
              >
                Load attachments
              </button>
            )}
            {selectedAttachmentsState?.error && (
              <div className="mt-2 text-sm text-red-500">{selectedAttachmentsState.error}</div>
            )}
          </div>
        )}
      </div>

      {/* Nested Replies */}
      {hasReplies && isExpanded && (
        <div className="space-y-0">
          {email.replies!.map((reply, idx) => (
            <EmailThreadItem
              key={reply.id ?? idx}
              email={reply}
              level={level + 1}
              isRoot={false}
              showHeader={true}
              selectedEmailIdForApi={selectedEmailIdForApi}
              selectedEmailKey={selectedEmailKey}
              selectedAttachmentsState={null}
              loadAttachments={loadAttachments}
              downloadAttachment={downloadAttachment}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ContactEmailsCard({
  contactEmail,
  contactEmails,
}: ContactEmailsCardProps) {
  const [emails, setEmails] = useState<RawEmail[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedEmail, setSelectedEmail] = useState<RawEmail | null>(null);
  const [emailDetailsOpen, setEmailDetailsOpen] = useState(false);
  const [attachmentsByEmail, setAttachmentsByEmail] = useState<
    Record<string, { loading: boolean; error: string | null; items: EmailAttachment[] | null }>
  >({});

  const selectedEmailKey = useMemo(() => {
    if (!selectedEmail) return null;
    const id = selectedEmail.id ?? selectedEmail.Id ?? selectedEmail.microsoft_mail_id ?? null;
    if (id == null) return null;
    return String(id);
  }, [selectedEmail]);

  const selectedEmailIdForApi = useMemo(() => {
    if (!selectedEmail) return "";
    return String(selectedEmail.id ?? selectedEmail.Id ?? "");
  }, [selectedEmail]);

  const selectedAttachmentsState = useMemo(() => {
    if (!selectedEmailKey) return null;
    return attachmentsByEmail[selectedEmailKey] ?? null;
  }, [attachmentsByEmail, selectedEmailKey]);

  const contactEmailsKey = useMemo(() => (contactEmails ?? []).join("|"), [contactEmails]);

  const openEmailDetails = (email: RawEmail) => {
    setSelectedEmail(email);
    setEmailDetailsOpen(true);
  };

  const closeEmailDetails = () => {
    setEmailDetailsOpen(false);
    setSelectedEmail(null);
  };

  useEffect(() => {
    const fetchEmails = async () => {
      if (!contactEmail) {
        setEmails([]);
        return;
      }

      const additionalEmails = (contactEmails ?? [])
        .map((e) => (typeof e === "string" ? e.trim() : ""))
        .filter(Boolean)
        .filter((e) => e.toLowerCase() !== contactEmail.toLowerCase());

      const dedupedAdditionalEmails = Array.from(
        new Set(additionalEmails.map((e) => e.toLowerCase()))
      ).map((lower) => additionalEmails.find((e) => e.toLowerCase() === lower) as string);

      setLoading(true);
      setError(null);

      try {
        const contactEmailsParam = dedupedAdditionalEmails.length
          ? `&contactEmails=${encodeURIComponent(dedupedAdditionalEmails.join(","))}`
          : "";

        const url = `${API_BASE_URL}/F9F0A1B2?contactEmail=${encodeURIComponent(
          contactEmail
        )}${contactEmailsParam}&page=1&pageSize=20`;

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
  // eslint-disable-next-line react-hooks/exhaustive-deps -- contactEmails is an array prop that gets a new reference on every parent render; contactEmailsKey (a stable string) already tracks content changes
  }, [contactEmail, contactEmailsKey]);

  const hasEmails = emails && emails.length > 0;

  // Badge count like DMs card (show only when loaded/error)
  const showBadge = emails !== null || !!error;
  const emailCount = emails?.length ?? 0;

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

  const downloadAttachment = async (emailId: string, attachment: EmailAttachment) => {
    if (!emailId || !attachment?.id || !attachment?.providerId) return;

    try {
      const url = `${API_BASE_URL}/B7C8D9E0?emailId=${encodeURIComponent(
        emailId
      )}&attachmentId=${encodeURIComponent(
        String(attachment.id)
      )}&providerId=${encodeURIComponent(String(attachment.providerId))}`;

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
    <div className="relative bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      {showBadge && (
        <span
          className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-primary/10 text-teams-primary border border-teams-primary/30"
          title={`${emailCount} email${emailCount === 1 ? "" : "s"}`}
          aria-label={`Emails count: ${emailCount}`}
        >
          {emailCount}
        </span>
      )}

      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold flex items-center gap-2 text-teams-foreground">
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
        <div className="text-xs text-red-500 py-3">{error}</div>
      )}

      {!loading && !error && !hasEmails && (
        <div className="text-xs text-teams-foreground-muted py-3">
          {contactEmail
            ? "No emails found for this contact yet."
            : "No email address available for this contact."}
        </div>
      )}

      {!loading && !error && hasEmails && (
        <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
          {emails!.map((email, index) => {
            const subject = getEmailSubject(email);
            const from = getEmailFrom(email);
            const dateStr = getEmailDate(email);
            const preview = getEmailPreview(email);
            const emailKey = String(email.id ?? index);
            const attachmentState = attachmentsByEmail[emailKey];
            const emailIdForApi = String(email.id ?? "");
            const providerIconUrl = getEmailProviderIconUrl(email);
            const hasAttachments = !!(email.hasAttachments || email.HasAttachments);

            return (
              <div
                key={email.id ?? email.microsoft_mail_id ?? index}
                className="p-3 bg-teams-card hover:bg-teams-card-hover transition-all duration-150 rounded-lg border border-teams-divider/70 shadow-xs cursor-pointer"
                role="button"
                tabIndex={0}
                onClick={() => openEmailDetails(email)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openEmailDetails(email);
                  }
                }}
              >
                <div className="flex items-start gap-2">
                  {providerIconUrl && (
                    <img
                      src={providerIconUrl}
                      alt=""
                      className="w-4 h-4 mt-0.5 rounded-sm object-contain flex-shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className="font-medium text-sm text-teams-foreground line-clamp-1"
                        title={subject}
                      >
                        {subject}
                      </h3>
                      {dateStr && (
                        <span className="text-[11px] text-teams-foreground-muted whitespace-nowrap ml-2 flex-shrink-0 px-2 py-0.5 rounded-full bg-teams-hover/70">
                          {dateStr}
                        </span>
                      )}
                    </div>
                    {from && (
                      <p
                        className="text-xs text-teams-foreground-muted truncate"
                        title={from}
                      >
                        From: {from}
                      </p>
                    )}
                    {preview && (
                      <p
                        className="mt-0.5 text-xs text-teams-foreground-muted line-clamp-3"
                        title={preview}
                      >
                        {preview}
                      </p>
                    )}
                  </div>
                </div>

                {hasAttachments && (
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
                                onClick={(e) => {
                                  e.stopPropagation();
                                  downloadAttachment(emailIdForApi, att);
                                }}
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
                        onClick={(e) => {
                          e.stopPropagation();
                          loadAttachments(emailKey, emailIdForApi);
                        }}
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
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={emailDetailsOpen} onOpenChange={(open) => (open ? setEmailDetailsOpen(true) : closeEmailDetails())}>
        <DialogContent className="max-w-[95vw] w-[95vw] max-h-[95vh] h-[95vh] bg-teams border border-teams-border overflow-hidden flex flex-col" style={{ backgroundColor: "#292929" }}>
          {selectedEmail && (
            <>
              <DialogHeader className="flex-shrink-0 pb-4 border-b border-teams-border">
                <div className="flex items-start gap-3">
                  {getEmailProviderIconUrl(selectedEmail) ? (
                    <img
                      src={getEmailProviderIconUrl(selectedEmail) as string}
                      alt=""
                      className="w-10 h-10 rounded-md object-contain bg-teams-card p-1.5 border border-teams-border flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-md bg-teams-card border border-teams-border flex items-center justify-center flex-shrink-0">
                      <Mail className="w-5 h-5 text-teams-primary" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <DialogTitle className="text-teams-foreground text-xs font-semibold">
                      {getEmailSubject(selectedEmail)}
                    </DialogTitle>

                    <div className="mt-3 space-y-2 text-sm">
                      <div className="grid grid-cols-[56px_1fr] gap-x-3 gap-y-1 items-start">
                        <div className="text-teams-foreground-muted font-medium">From</div>
                        <div className="text-teams-foreground break-words">
                          {getEmailFrom(selectedEmail) || "Unknown"}
                        </div>

                        <div className="text-teams-foreground-muted font-medium">To</div>
                        <div className="text-teams-foreground break-words">
                          {getEmailTo(selectedEmail) || "Unknown"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2 text-sm text-teams-foreground-muted">
                      {getEmailDate(selectedEmail) && (
                        <span className="inline-flex items-center rounded-full bg-teams-hover/70 px-3 py-1">
                          {getEmailDate(selectedEmail)}
                        </span>
                      )}
                      {(selectedEmail.hasAttachments || selectedEmail.HasAttachments) && (
                        <span className="inline-flex items-center rounded-full bg-teams-hover/70 px-3 py-1">
                          ðŸ“Ž Attachments
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="flex-1 overflow-y-auto mt-4 space-y-4 pr-2">
                <EmailThreadItem
                  email={selectedEmail}
                  level={0}
                  isRoot={true}
                  showHeader={false}
                  selectedEmailIdForApi={selectedEmailIdForApi}
                  selectedEmailKey={selectedEmailKey}
                  selectedAttachmentsState={selectedAttachmentsState}
                  loadAttachments={loadAttachments}
                  downloadAttachment={downloadAttachment}
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

