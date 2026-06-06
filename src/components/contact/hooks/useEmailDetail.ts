// SAL-596: Fetch the full (untruncated) email body for the contact-timeline
// email full view from GET /A8B9C0D1/{activity-uuid}.
import { useQuery } from "@tanstack/react-query";
import { activityApi } from "@/api/activityApi";
import type { RawEmail } from "../timeline/types";

// The A8B9C0D1 detail endpoint keys on a CRM activity GUID. Confirmed against a
// live F9F0A1B2 (Graph/Outlook) payload, those emails expose only a Microsoft
// Graph mail id (e.g. "AAMkAD…") — NOT a GUID — and passing it 404s. So accept a
// candidate only when it is a real GUID; otherwise return "" to disable the fetch
// and let the caller fall back to the full body already present in the list payload.
const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";

/**
 * Resolve the activity GUID to pass as the {activity-uuid} path segment to the
 * A8B9C0D1 detail endpoint. Returns "" when the email carries no usable GUID
 * (e.g. Graph-synced emails, whose only id is the Microsoft mail id) — the modal
 * then renders the full body already included in the F9F0A1B2 payload.
 */
export function getEmailActivityUuid(email: RawEmail | null | undefined): string {
  if (!email) return "";
  const rec = email as Record<string, unknown>;
  const candidates = [
    rec.activityId,
    rec.activityid,
    rec.activity_id,
    rec.contactActivityId,
    rec.id,
    rec.Id,
  ];
  for (const v of candidates) {
    if (typeof v !== "string") continue;
    const trimmed = v.trim();
    if (GUID_RE.test(trimmed) && trimmed.toLowerCase() !== EMPTY_GUID) return trimmed;
  }
  return "";
}

/**
 * Extract the complete email body string from the detail response, tolerating
 * the same field-name/casing variants the timeline already handles. Returns ""
 * when no body field is present.
 */
export function extractEmailBody(detail: Record<string, unknown> | null | undefined): string {
  if (!detail) return "";
  const direct =
    detail.body ??
    detail.Body ??
    detail.htmlBody ??
    detail.HtmlBody ??
    detail.textBody ??
    detail.TextBody ??
    detail.content ??
    detail.Content;

  if (typeof direct === "string") return direct;
  if (direct && typeof direct === "object") {
    const inner = (direct as Record<string, unknown>).content ?? (direct as Record<string, unknown>).Content;
    if (typeof inner === "string") return inner;
  }
  return "";
}

/**
 * TanStack Query hook for the full email body. Cached for the session so
 * re-opening the same email's full view does not refetch (SC-007). Pass
 * enabled=false while the modal is closed.
 */
export function useEmailDetail(activityUuid: string, enabled: boolean) {
  return useQuery<Record<string, unknown>>({
    queryKey: ["emailDetail", activityUuid],
    queryFn: () => activityApi.getEmailDetail(activityUuid),
    enabled: enabled && !!activityUuid,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
