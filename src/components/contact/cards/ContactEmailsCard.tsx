import React, { useEffect, useMemo, useRef, useState } from "react";
import { Mail, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";
import { useContactCardData } from "../hooks/useContactCardData";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TranslateIcon } from "@/components/common/TranslateIcon";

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
      return messageOnly.slice(0, maxMessageLength).trimEnd() + "…";
    }
  }

  if (!normalized) return null;

  const maxLength = 220;
  if (normalized.length <= maxLength) return normalized;

  return normalized.slice(0, maxLength).trimEnd() + "…";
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

  return `${datePart} · ${timePart}`;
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

        <div className="text-xs text-teams-foreground whitespace-pre-wrap break-words leading-relaxed">
          {getEmailBody(email) || getEmailPreview(email) || "No content available."}
        </div>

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
                      📎 {att.name || `Attachment ${idx + 1}`}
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

interface EmailsCacheData {
  emails: RawEmail[];
  hasMore: boolean;
}

export default function ContactEmailsCard({
  contactEmail,
  contactEmails,
}: ContactEmailsCardProps) {
  // ---- refs (avoid stale closures in the scroll handler) ----
  const pageRef = useRef(2);
  const hasMoreRef = useRef(true);
  const isFetchingRef = useRef(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fetchPageRef = useRef<(pageNum: number) => void>(() => {});

  // ---- state for pages 2+ (infinite scroll) ----
  const [moreEmails, setMoreEmails] = useState<RawEmail[]>([]);
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // ---- dialog / attachment state (unchanged) ----
  const [selectedEmail, setSelectedEmail] = useState<RawEmail | null>(null);
  const [emailDetailsOpen, setEmailDetailsOpen] = useState(false);
  const [attachmentsByEmail, setAttachmentsByEmail] = useState<
    Record<string, { loading: boolean; error: string | null; items: EmailAttachment[] | null }>
  >({});

  // ---- memos ----
  const contactEmailsKey = useMemo(() => (contactEmails ?? []).join("|"), [contactEmails]);

  const cacheKey = useMemo(() => {
    if (!contactEmail) return "";
    const additional = (contactEmails ?? [])
      .map((e) => (typeof e === "string" ? e.trim() : ""))
      .filter(Boolean)
      .filter((e) => e.toLowerCase() !== contactEmail.toLowerCase());
    const deduped = Array.from(new Set(additional.map((e) => e.toLowerCase()))).map(
      (lower) => additional.find((e) => e.toLowerCase() === lower) as string
    );
    return `${contactEmail}|${deduped.sort().join(",")}`;
  }, [contactEmail, contactEmailsKey]);

  // ---- Hook for page 1 with IndexedDB caching ----
  const { data: page1Data, isLoading: isInitialLoading, error: hookError } = useContactCardData<EmailsCacheData>({
    contactId: cacheKey,
    cardType: "emails",
    enabled: !!contactEmail,
    fetchFn: async (signal) => {
      const additional = (contactEmails ?? [])
        .map((e) => (typeof e === "string" ? e.trim() : ""))
        .filter(Boolean)
        .filter((e) => e.toLowerCase() !== contactEmail!.toLowerCase());
      const deduped = Array.from(new Set(additional.map((e) => e.toLowerCase()))).map(
        (lower) => additional.find((e) => e.toLowerCase() === lower) as string
      );
      const emailsParam = deduped.length
        ? `&contactEmails=${encodeURIComponent(deduped.join(","))}`
        : "";
      const url = `${API_BASE_URL}/F9F0A1B2?contactEmail=${encodeURIComponent(
        contactEmail!
      )}${emailsParam}&page=1&pageSize=20`;
      const resp = await fetch(url, {
        method: "GET",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
        signal,
      });
      if (!resp.ok) throw new Error(`Failed to fetch emails: ${resp.status}`);
      const raw = await resp.json();
      const incoming: RawEmail[] = Array.isArray(raw.emails)
        ? (raw.emails as RawEmail[])
        : normalizeEmailResponse(raw);
      const newHasMore =
        typeof raw.hasMore === "boolean" ? raw.hasMore : incoming.length >= 20;
      return { emails: incoming, hasMore: newHasMore };
    },
  });

  // ---- Combined email list (page 1 from hook + pages 2+ from scroll) ----
  const allEmails = useMemo(() => {
    const base = page1Data?.emails || [];
    if (moreEmails.length === 0) return base;
    const ids = new Set(base.map((e) => String(e.id ?? e.Id ?? e.microsoft_mail_id ?? "")));
    return [...base, ...moreEmails.filter((e) => !ids.has(String(e.id ?? e.Id ?? e.microsoft_mail_id ?? "")))];
  }, [page1Data, moreEmails]);

  // ---- Sync refs when page1 data arrives ----
  useEffect(() => {
    if (page1Data) {
      hasMoreRef.current = page1Data.hasMore;
      setHasMore(page1Data.hasMore);
      pageRef.current = 2;
    }
  }, [page1Data]);

  // ---- Reset pagination on contact change ----
  useEffect(() => {
    setMoreEmails([]);
    setIsFetchingNextPage(false);
    setFetchError(null);
    setHasMore(true);
    pageRef.current = 2;
    hasMoreRef.current = true;
    isFetchingRef.current = false;
  }, [contactEmail, contactEmailsKey]);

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

  // ---- fetch function for pages 2+ ----
  const fetchPage = async (pageNum: number) => {
    if (isFetchingRef.current || !contactEmail || pageNum < 2) return;
    isFetchingRef.current = true;
    setIsFetchingNextPage(true);
    setFetchError(null);

    try {
      const additional = (contactEmails ?? [])
        .map((e) => (typeof e === "string" ? e.trim() : ""))
        .filter(Boolean)
        .filter((e) => e.toLowerCase() !== contactEmail.toLowerCase());
      const deduped = Array.from(new Set(additional.map((e) => e.toLowerCase()))).map(
        (lower) => additional.find((e) => e.toLowerCase() === lower) as string
      );

      const emailsParam = deduped.length
        ? `&contactEmails=${encodeURIComponent(deduped.join(","))}`
        : "";

      const url = `${API_BASE_URL}/F9F0A1B2?contactEmail=${encodeURIComponent(
        contactEmail
      )}${emailsParam}&page=${pageNum}&pageSize=20`;

      const resp = await fetch(url, {
        method: "GET",
        headers: {
          authToken: localStorage.getItem("authToken") || "",
          "Content-Type": "application/json",
        },
      });

      if (!resp.ok) throw new Error(`Failed to fetch emails: ${resp.status}`);

      const raw = await resp.json();
      const incoming: RawEmail[] = Array.isArray(raw.emails)
        ? (raw.emails as RawEmail[])
        : normalizeEmailResponse(raw);
      const newHasMore =
        typeof raw.hasMore === "boolean" ? raw.hasMore : incoming.length >= 20;

      setMoreEmails((prev) => {
        const allExisting = [...(page1Data?.emails || []), ...prev];
        const seenIds = new Set(
          allExisting.map((e) => String(e.id ?? e.Id ?? e.microsoft_mail_id ?? ""))
        );
        const unique = incoming.filter(
          (e) => !seenIds.has(String(e.id ?? e.Id ?? e.microsoft_mail_id ?? ""))
        );
        return [...prev, ...unique];
      });

      setHasMore(newHasMore);
      hasMoreRef.current = newHasMore;
      pageRef.current = pageNum + 1;
    } catch (e) {
      console.error("Error fetching contact emails:", e);
      setFetchError(
        e instanceof Error ? e.message : "Failed to load emails. Please try again."
      );
    } finally {
      isFetchingRef.current = false;
      setIsFetchingNextPage(false);
    }
  };

  // Keep ref up-to-date every render so scroll handler always calls the latest version
  fetchPageRef.current = fetchPage;

  // ---- effect 2: attach scroll listener (scroll container is always in DOM) ----
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, clientHeight, scrollHeight } = container;
      if (scrollTop + clientHeight >= scrollHeight - 80) {
        if (hasMoreRef.current && !isFetchingRef.current) {
          fetchPageRef.current(pageRef.current);
        }
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []); // Empty deps: all dynamic values accessed via refs

  // ---- dialog helpers ----
  const openEmailDetails = (email: RawEmail) => {
    setSelectedEmail(email);
    setEmailDetailsOpen(true);
  };

  const closeEmailDetails = () => {
    setEmailDetailsOpen(false);
    setSelectedEmail(null);
  };

  // ---- badge ----
  const showBadge = !isInitialLoading && (allEmails.length > 0 || !!hookError || !!fetchError);
  const emailCount = allEmails.length;

  // ---- load attachments ----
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

      if (!resp.ok) throw new Error(`Failed to fetch attachments: ${resp.status}`);

      const raw = await resp.json();
      const items = normalizeAttachmentsResponse(raw);

      setAttachmentsByEmail((prev) => ({
        ...prev,
        [emailKey]: { loading: false, error: null, items },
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

  // ---- download attachment ----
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

      if (!resp.ok) throw new Error(`Failed to download attachment: ${resp.status}`);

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

      {/* Initial loading state */}
      {isInitialLoading && (
        <div className="flex items-center justify-center py-6 text-sm text-teams-foreground-muted">
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          <span>Loading emails...</span>
        </div>
      )}

      {/* Initial error (no emails loaded yet) */}
      {!isInitialLoading && hookError && allEmails.length === 0 && (
        <div className="text-xs text-red-500 py-3">{hookError}</div>
      )}

      {/* Empty state */}
      {!isInitialLoading && !hookError && allEmails.length === 0 && (
        <div className="text-xs text-teams-foreground-muted py-3">
          {contactEmail
            ? "No emails found for this contact yet."
            : "No email address available for this contact."}
        </div>
      )}

      {/* Scroll container — always in DOM so scrollContainerRef is available on mount */}
      {!isInitialLoading && (
        <div ref={scrollContainerRef} className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
          {allEmails.map((email, index) => {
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
                      <p className="text-xs text-teams-foreground-muted truncate" title={from}>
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
                        <div className="font-medium text-teams-foreground text-xs">Attachments</div>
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
                      <div className="mt-1 text-red-500">{attachmentState.error}</div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Loading next page skeleton */}
          {isFetchingNextPage && (
            <div className="flex items-center justify-center py-3 text-sm text-teams-foreground-muted">
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              <span>Loading more emails...</span>
            </div>
          )}

          {/* All emails loaded footer */}
          {!hasMore && allEmails.length > 0 && !isFetchingNextPage && (
            <div className="text-center py-2 text-xs text-teams-foreground-muted border-t border-teams-border/50 mt-1">
              All emails loaded
            </div>
          )}

          {/* Next-page error with retry */}
          {fetchError && allEmails.length > 0 && (
            <div className="flex items-center justify-between py-2 px-1 text-xs border-t border-teams-border/50 mt-1">
              <span className="text-red-500 truncate mr-2">Failed to load more emails</span>
              <button
                type="button"
                className="text-teams-link hover:text-teams-link-hover underline text-xs whitespace-nowrap"
                onClick={() => fetchPageRef.current(pageRef.current)}
              >
                Retry
              </button>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={emailDetailsOpen}
        onOpenChange={(open) => (open ? setEmailDetailsOpen(true) : closeEmailDetails())}
      >
        <DialogContent
          className="max-w-[95vw] w-[95vw] max-h-[95vh] h-[95vh] bg-teams border border-teams-border overflow-hidden flex flex-col"
          style={{ backgroundColor: "#292929" }}
        >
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
                          📎 Attachments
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
