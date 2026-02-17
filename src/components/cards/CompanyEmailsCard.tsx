import React, { useEffect, useState } from "react";
import { Mail, Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";

interface CompanyEmailsCardProps {
  domain?: string;
}

interface RawEmail {
  [key: string]: unknown;
}

type UnknownRecord = Record<string, unknown>;

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === "object" ? (value as UnknownRecord) : {};
}

function toStringOrEmpty(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function getFirstString(obj: UnknownRecord, keys: string[]): string {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "string" && v) return v;
  }
  return "";
}

function normalizeEmailResponse(raw: unknown): RawEmail[] {
  if (!raw) return [];

  if (Array.isArray(raw)) return raw as RawEmail[];

  const obj = raw as { data?: unknown; emails?: unknown; items?: unknown };

  if (Array.isArray(obj.data)) return obj.data as RawEmail[];
  if (Array.isArray(obj.emails)) return obj.emails as RawEmail[];
  if (Array.isArray(obj.items)) return obj.items as RawEmail[];

  return [];
}

function normalizeAttachmentsResponse(raw: unknown): unknown[] {
  if (!raw) return [];

  if (Array.isArray(raw)) return raw as unknown[];

  const obj = raw as { data?: unknown; attachments?: unknown; items?: unknown };

  if (Array.isArray(obj.data)) return obj.data as unknown[];
  if (Array.isArray(obj.attachments)) return obj.attachments as unknown[];
  if (Array.isArray(obj.items)) return obj.items as unknown[];

  return [obj] as unknown[];
}

function getEmailSubject(email: RawEmail): string {
  const rec = asRecord(email);
  return (
    getFirstString(rec, ["subject", "Subject", "title", "Topic"]) || "No subject"
  );
}

function getEmailFrom(email: RawEmail): string {
  const rec = asRecord(email);
  return getFirstString(rec, [
    "from",
    "From",
    "sender",
    "Sender",
    "fromEmail",
    "fromEmailAddress",
  ]);
}

function getEmailPreview(email: RawEmail): string | null {
  const rec = asRecord(email);
  const rawBody: unknown =
    rec.bodyPreview ??
    rec.BodyPreview ??
    rec.preview ??
    rec.snippet ??
    rec.textBody ??
    rec.text ??
    rec.body ??
    rec.Body ??
    rec.content ??
    null;

  if (!rawBody || typeof rawBody !== "string") return null;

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
  const rec = asRecord(email);
  const value: unknown =
    rec.receivedAt ??
    rec.receivedDateTime ??
    rec.sentAt ??
    rec.sentOn ??
    rec.createdAt ??
    rec.CreatedDate ??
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
  const rec = asRecord(email);
  const provider = asRecord(rec.provider);
  const providerId =
    getFirstString(rec, ["providerId", "providerid", "ProviderId"]) ||
    toStringOrEmpty(provider.id);

  if (!providerId) return null;

  return `https://wcst01.blob.core.windows.net/provider/${providerId}.png`;
}

export default function CompanyEmailsCard({ domain }: CompanyEmailsCardProps) {
  const [emails, setEmails] = useState<RawEmail[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attachmentsByEmail, setAttachmentsByEmail] = useState<
    Record<string, { loading: boolean; error: string | null; items: unknown[] | null }>
  >({});

  useEffect(() => {
    const fetchEmails = async () => {
      if (!domain) {
        setEmails([]);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const url = `${API_BASE_URL}/C0A9B1D2?domain=${encodeURIComponent(
          domain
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
        console.error("Error fetching company emails:", e);
        setError(
          e instanceof Error ? e.message : "Failed to load emails. Please try again."
        );
        setEmails([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEmails();
  }, [domain]);

  const hasEmails = emails && emails.length > 0;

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

  const downloadAttachment = async (emailId: string, attachment: unknown) => {
    const att = asRecord(attachment);
    const attachmentId = toStringOrEmpty(att.id);
    const providerId = toStringOrEmpty(att.providerId);
    const attachmentName = toStringOrEmpty(att.name);

    if (!emailId || !attachmentId || !providerId) return;

    try {
      const url = `${API_BASE_URL}/B7C8D9E0?emailId=${encodeURIComponent(
        emailId
      )}&attachmentId=${encodeURIComponent(
        attachmentId
      )}&providerId=${encodeURIComponent(providerId)}`;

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
      link.download = attachmentName || "attachment";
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

      {!loading && error && <div className="text-xs text-red-500 py-3">{error}</div>}

      {!loading && !error && !hasEmails && (
        <div className="text-xs text-teams-foreground-muted py-3">
          {domain ? "No emails found for this company yet." : "No company domain available."}
        </div>
      )}

      {!loading && !error && hasEmails && (
        <div className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
          {emails!.map((email, index) => {
            const rec = asRecord(email);
            const subject = getEmailSubject(email);
            const from = getEmailFrom(email);
            const dateStr = getEmailDate(email);
            const preview = getEmailPreview(email);
            const emailIdValue = toStringOrEmpty(rec.id) || toStringOrEmpty(rec.microsoft_mail_id) || String(index);
            const emailKey = emailIdValue;
            const attachmentState = attachmentsByEmail[emailKey];
            const emailIdForApi = emailIdValue;
            const providerIconUrl = getEmailProviderIconUrl(email);
            const hasAttachments = rec.hasAttachments === true;

            return (
              <div
                key={emailIdValue}
                className="p-3 bg-teams-card hover:bg-teams-card-hover transition-all duration-150 rounded-lg border border-teams-divider/70 shadow-xs"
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
                            <li
                              key={toStringOrEmpty(asRecord(att).id) || String(idx)}
                              className="flex items-center gap-1"
                            >
                              <button
                                type="button"
                                className="text-teams-link hover:text-teams-link-hover underline-offset-2 hover:underline text-xs"
                                onClick={() => downloadAttachment(emailIdForApi, att)}
                                title={toStringOrEmpty(asRecord(att).name) || `Attachment ${idx + 1}`}
                              >
                                {toStringOrEmpty(asRecord(att).name) || `Attachment ${idx + 1}`}
                              </button>
                              {typeof asRecord(att).size === "number" && (
                                <span className="ml-1 text-[10px] text-muted-foreground whitespace-nowrap">
                                  ({(((asRecord(att).size as number) || 0) / 1024).toFixed(1)} KB)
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
                      <div className="mt-1 text-red-500">{attachmentState.error}</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

