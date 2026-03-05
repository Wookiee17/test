import React, { useEffect, useRef, useState, useMemo } from "react";
import { Mail, Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/utils";
import CardActions from "@/components/ui/CardActions";
import { useContactCardData } from "@/components/contact/hooks/useContactCardData";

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
      return messageOnly.slice(0, maxMessageLength).trimEnd() + "…";
    }
  }

  if (!normalized) return null;

  const maxLength = 220;
  if (normalized.length <= maxLength) return normalized;

  return normalized.slice(0, maxLength).trimEnd() + "…";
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

  return `${datePart} · ${timePart}`;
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

interface EmailsCacheData {
  emails: RawEmail[];
  hasMore: boolean;
}

export default function CompanyEmailsCard({ domain }: CompanyEmailsCardProps) {
  // ---- refs (avoid stale closures in the scroll handler) ----
  const pageRef = useRef(2);
  const hasMoreRef = useRef(true);
  const isFetchingRef = useRef(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fetchPageRef = useRef<(pageNum: number) => void>(() => {});

  // ---- Hook for page 1 with IndexedDB caching ----
  const { data: page1Data, isLoading: isInitialLoading, error: hookError } = useContactCardData<EmailsCacheData>({
    contactId: domain || "",
    cardType: "companyEmails",
    cardLabel: "Company Emails",
    enabled: !!domain,
    fetchFn: async (signal) => {
      const url = `${API_BASE_URL}/C0A9B1D2?domain=${encodeURIComponent(domain!)}&page=1&pageSize=20`;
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
      const newHasMore = typeof raw.hasMore === "boolean" ? raw.hasMore : incoming.length >= 20;
      return { emails: incoming, hasMore: newHasMore };
    },
  });

  // ---- State for pages 2+ ----
  const [moreEmails, setMoreEmails] = useState<RawEmail[]>([]);
  const [isFetchingNextPage, setIsFetchingNextPage] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // ---- attachment state (unchanged) ----
  const [attachmentsByEmail, setAttachmentsByEmail] = useState<
    Record<string, { loading: boolean; error: string | null; items: unknown[] | null }>
  >({});

  // Sync when page1Data arrives
  useEffect(() => {
    if (page1Data) {
      hasMoreRef.current = page1Data.hasMore;
      setHasMore(page1Data.hasMore);
      pageRef.current = 2;
    }
  }, [page1Data]);

  // Reset on domain change
  useEffect(() => {
    setMoreEmails([]);
    setFetchError(null);
    setHasMore(true);
    pageRef.current = 2;
    hasMoreRef.current = true;
    isFetchingRef.current = false;
  }, [domain]);

  // Combined email list
  const allEmails = useMemo(() => {
    const base = page1Data?.emails || [];
    if (moreEmails.length === 0) return base;
    const seenIds = new Set(
      base.map((e) => {
        const rec = asRecord(e);
        return toStringOrEmpty(rec.id) || toStringOrEmpty(rec.microsoft_mail_id);
      })
    );
    const unique = moreEmails.filter((e) => {
      const rec = asRecord(e);
      const id = toStringOrEmpty(rec.id) || toStringOrEmpty(rec.microsoft_mail_id);
      return !seenIds.has(id);
    });
    return [...base, ...unique];
  }, [page1Data, moreEmails]);

  // ---- fetch function (pages 2+) ----
  const fetchPage = async (pageNum: number) => {
    if (isFetchingRef.current || !domain || pageNum < 2) return;
    isFetchingRef.current = true;
    setIsFetchingNextPage(true);
    setFetchError(null);

    try {
      const url = `${API_BASE_URL}/C0A9B1D2?domain=${encodeURIComponent(domain)}&page=${pageNum}&pageSize=20`;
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
      const newHasMore = typeof raw.hasMore === "boolean" ? raw.hasMore : incoming.length >= 20;

      setMoreEmails((prev) => [...prev, ...incoming]);
      setHasMore(newHasMore);
      hasMoreRef.current = newHasMore;
      pageRef.current = pageNum + 1;
    } catch (e) {
      console.error("Error fetching company emails:", e);
      setFetchError(e instanceof Error ? e.message : "Failed to load emails. Please try again.");
    } finally {
      isFetchingRef.current = false;
      setIsFetchingNextPage(false);
    }
  };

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

      if (!resp.ok) throw new Error(`Failed to download attachment: ${resp.status}`);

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

      {/* Initial loading state */}
      {isInitialLoading && (
        <div className="flex items-center justify-center py-6 text-sm text-teams-foreground-muted">
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          <span>Loading emails...</span>
        </div>
      )}

      {/* Initial error (no emails loaded yet) */}
      {!isInitialLoading && (hookError || fetchError) && allEmails.length === 0 && (
        <div className="text-xs text-red-500 py-3">{hookError || fetchError}</div>
      )}

      {/* Empty state */}
      {!isInitialLoading && !hookError && !fetchError && allEmails.length === 0 && (
        <div className="text-xs text-teams-foreground-muted py-3">
          {domain ? "No emails found for this company yet." : "No company domain available."}
        </div>
      )}

      {/* Scroll container — always in DOM so scrollContainerRef is available on mount */}
      {!isInitialLoading && (
        <div ref={scrollContainerRef} className="space-y-2 max-h-[440px] overflow-y-auto pr-1">
          {allEmails.map((email, index) => {
            const rec = asRecord(email);
            const subject = getEmailSubject(email);
            const from = getEmailFrom(email);
            const dateStr = getEmailDate(email);
            const preview = getEmailPreview(email);
            const emailIdValue =
              toStringOrEmpty(rec.id) ||
              toStringOrEmpty(rec.microsoft_mail_id) ||
              String(index);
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
                                title={
                                  toStringOrEmpty(asRecord(att).name) ||
                                  `Attachment ${idx + 1}`
                                }
                              >
                                {toStringOrEmpty(asRecord(att).name) ||
                                  `Attachment ${idx + 1}`}
                              </button>
                              {typeof asRecord(att).size === "number" && (
                                <span className="ml-1 text-[10px] text-muted-foreground whitespace-nowrap">
                                  (
                                  {(
                                    ((asRecord(att).size as number) || 0) / 1024
                                  ).toFixed(1)}{" "}
                                  KB)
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
    </div>
  );
}
