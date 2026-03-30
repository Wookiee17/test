import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { API_BASE_URL } from "@/lib/utils";
import { MessageCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CardLoadingState, CardError } from "@/types/loading";
import { normalizeApiError } from "@/utils/cardLoadingUtils";
import { useContactCardData } from "../hooks/useContactCardData";
import { useWebSocket } from "@/hooks/useWebSocket";
import { Contact } from "@/types";

interface ContactDMsCardProps {
  contactId?: string;
  linkedinUrl?: string;
  loadingState?: CardLoadingState;
  onLoadingComplete?: (data: unknown) => void;
  onLoadingError?: (error: CardError) => void;
  apisHaveFailed?: boolean; // New prop to indicate all APIs failed
}

export interface LinkedinOutreach {
  id: string;
  contactId: string;
  userId: string;
  outreachTypeId: string;
  message: string;
  selectedTemplateName: string;
  sentOn?: string | null;
  isSentByUser?: boolean;
}

// Try to support both array response and { data: [...] }
function normalizeOutreachResponse(raw: unknown): LinkedinOutreach[] {
  const container = raw as { data?: unknown } | unknown[] | undefined;
  const listUnknown: unknown = Array.isArray(container)
    ? container
    : (container && (container as { data?: unknown }).data) ?? [];

  if (!Array.isArray(listUnknown)) return [];

  return listUnknown.map((x: unknown) => {
    const obj = x as Record<string, unknown>;
    return {
      id: String(obj.id ?? obj.Id ?? ""),
      contactId: String(obj.contactId ?? obj.ContactId ?? ""),
      userId: String(obj.userId ?? obj.UserId ?? ""),
      outreachTypeId: String(obj.outreachTypeId ?? obj.OutreachTypeId ?? ""),
      message: String(obj.message ?? obj.Message ?? ""),
      selectedTemplateName: String(obj.selectedTemplateName ?? obj.SelectedTemplateName ?? ""),
      sentOn: (obj.sentOn as string | undefined) ?? (obj.SentOn as string | undefined) ?? null,
      isSentByUser: (obj.isSentByUser as boolean | undefined) ?? (obj.IsSentByUser as boolean | undefined) ?? undefined,
    };
  });
}

function formatTimestamp(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";

  // e.g., Sep 22, 7:15 PM
  return d.toLocaleString(undefined, {
    month: "short",
    day: "2-digit",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function ContactDMsCard({
  contactId,
  linkedinUrl,
  loadingState,
  onLoadingComplete,
  onLoadingError,
  apisHaveFailed
}: ContactDMsCardProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();

  const { data: items, isLoading, error, refresh } = useContactCardData<LinkedinOutreach[]>({
    contactId: contactId || "",
    cardType: "dms",
    enabled: !!contactId && !apisHaveFailed,
    fetchFn: async (signal) => {
      const res = await fetch(
        `${API_BASE_URL}/27BBA640?contactId=${encodeURIComponent(contactId || "")}`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            authToken: localStorage.getItem("authToken") || "",
          },
          signal,
        }
      );

      if (res.status === 404 || res.status === 204) return [];
      if (!res.ok) throw new Error(`Failed to load DMs: ${res.status}`);

      const raw = await res.json();
      return normalizeOutreachResponse(raw);
    },
    onSuccess: (data) => onLoadingComplete?.(data),
    onError: (err) => onLoadingError?.(normalizeApiError(err)),
  });

  const handleContactUpdated = useCallback((updatedContact: Contact) => {
    if (updatedContact.id !== contactId) return;
    refresh();
  }, [contactId, refresh]);

  useWebSocket({ onContactUpdated: handleContactUpdated });

  const empty = useMemo(() => items !== null && items.length === 0, [items]);

  // Sort messages by sentOn ASC, fallback to id to stabilize order
  const sortedItems = useMemo(() => {
    if (!items) return undefined;
    return [...items].sort((a, b) => {
      const ta = a.sentOn ? new Date(a.sentOn).getTime() : 0;
      const tb = b.sentOn ? new Date(b.sentOn).getTime() : 0;
      return ta - tb;
    });
  }, [items]);

  // Auto-scroll to bottom on load/update
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [sortedItems?.length]);

  const handleSend = () => {
    if (!linkedinUrl) {
      toast({
        variant: "destructive",
        title: "LinkedIn Profile Required",
        description: "Cannot send DMs without a LinkedIn profile. Please add a LinkedIn URL to this contact.",
      });
      return;
    }
    try {
      const urlStr = linkedinUrl.startsWith('http') ? linkedinUrl : `https://${linkedinUrl}`;
      // Open as-is without adding any referral/query params
      window.open(urlStr, '_blank', 'noopener,noreferrer');
    } catch (e) {
      // Fallback: open raw string
      window.open(linkedinUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const handleRespond = () => {
    if (!linkedinUrl) {
      toast({
        variant: "destructive",
        title: "LinkedIn Profile Required",
        description: "Cannot respond to DMs without a LinkedIn profile. Please add a LinkedIn URL to this contact.",
      });
      return;
    }
    try {
      const base = linkedinUrl.startsWith('http') ? linkedinUrl : `https://${linkedinUrl}`;
      const url = new URL(base);
      // if (!url.searchParams.has('respond')) {
      //   url.searchParams.append('respond', 'true');
      // }
      window.open(url.toString(), '_blank', 'noopener,noreferrer');
    } catch (e) {
      const sep = linkedinUrl.includes('?') ? '&' : '?';
      window.open(`${linkedinUrl}${sep}respond=true`, '_blank', 'noopener,noreferrer');
    }
  };

  // Badge count (show only when items are loaded or error state exists)
  const showBadge = items !== null || !!error;
  const messageCount = sortedItems?.length ?? 0;

  // Compute last contact date (most recent DM)
  const lastContactDate = useMemo(() => {
    if (!sortedItems || sortedItems.length === 0) return null;
    // sortedItems is sorted ASC, so last item is most recent
    const lastItem = sortedItems[sortedItems.length - 1];
    if (!lastItem.sentOn) return null;
    const d = new Date(lastItem.sentOn);
    if (isNaN(d.getTime())) return null;
    // Format as MM/DD/YYYY
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const year = d.getFullYear();
    return `${month}/${day}/${year}`;
  }, [sortedItems]);

  return (
    <div className="relative bg-teams-secondary p-4 rounded-lg border border-teams-border shadow-md mb-4">
      {/* Top-right Badge */}
      {showBadge && (
        <span
          className="absolute top-2 right-2 inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-teams-primary/10 text-teams-primary border border-teams-primary/30"
          title={`${messageCount} message${messageCount === 1 ? "" : "s"}`}
          aria-label={`Messages count: ${messageCount}`}
        >
          {messageCount}
        </span>
      )}
      {/* Header */}
      <div className="flex items-center mb-4">
        <MessageCircle className="w-5 h-5 mr-2 text-teams-primary" />
        <h2 className="text-xs font-semibold text-teams-foreground">DMs</h2>
        {lastContactDate && (
          <span className="ml-2 text-xs text-muted-foreground">
            [last contact: {lastContactDate}]
          </span>
        )}
      </div>

      {/* Messages Area */}
      <div className="space-y-4 mb-4">
        <div ref={listRef} className="max-h-80 overflow-y-auto space-y-4 pr-2">
          {isLoading && !error && (
            <div className="text-xs text-muted-foreground text-center py-4">Loading messages...</div>
          )}

          {error && (
            <div className="text-xs text-red-500 text-center py-4">{error}</div>
          )}

          {empty && !error && (
            <div className="text-xs text-muted-foreground text-center py-4">
              <div>Click below to start sending LinkedIn DM</div>
            </div>
          )}

          {sortedItems && sortedItems.length > 0 && sortedItems.map((m) => {
            const isCurrentUser = m.isSentByUser === true;
            return (
              <div key={m.id} className={`flex w-full ${isCurrentUser ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] ${isCurrentUser ? "ml-12" : "mr-12"}`}>
                  {/* Message Card */}
                  <div className={`rounded-lg px-4 py-3 shadow-sm border ${isCurrentUser
                    ? "bg-teams-primary text-teams-primary-foreground border-teams-primary"
                    : "bg-teams-surface text-teams-foreground border-teams-divider"
                    }`}>
                    <div className="text-xs whitespace-pre-wrap leading-relaxed">
                      {m.selectedTemplateName}
                    </div>
                  </div>
                  {/* Timestamp */}
                  {m.sentOn && (
                    <div className={`mt-1 text-xs ${isCurrentUser ? "text-right" : "text-left"}`}>
                      <span className="text-muted-foreground">
                        {formatTimestamp(m.sentOn)}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DM/Respond Button */}
      <div className="border-t border-teams-divider pt-3">
        <div className="flex justify-center">
          <button
            onClick={sortedItems && sortedItems.length > 0 ? handleRespond : handleSend}
            className="inline-flex items-center justify-center rounded-md bg-teams-primary text-teams-primary-foreground px-6 py-2 text-sm hover:opacity-90 border border-teams-primary shadow-sm"
            title={sortedItems && sortedItems.length > 0 ? "Respond" : "Send DM"}
          >
            {sortedItems && sortedItems.length > 0 ? "Respond" : "Send DM"}
          </button>
        </div>
      </div>
    </div>
  );
}

