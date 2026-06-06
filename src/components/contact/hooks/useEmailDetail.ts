// SAL-596: Fetch the full (untruncated) email body for the contact-timeline
// email full view from GET /A8B9C0D1/{activity-uuid}.
import { useQuery } from "@tanstack/react-query";
import { activityApi } from "@/api/activityApi";
import type { RawEmail } from "../timeline/types";

/**
 * Resolve the activity id to pass as the {activity-uuid} path segment to the
 * A8B9C0D1 detail endpoint. Precedence (per spec /clarify): activityId → id →
 * raw id variants. Returns "" when no usable id is present.
 *
 * NOTE: confirm the live payload keys against a staging response; this is the
 * single place to adjust the lookup key if the backend keys on a different id.
 */
export function getEmailActivityUuid(email: RawEmail | null | undefined): string {
  if (!email) return "";
  const rec = email as Record<string, unknown>;
  const candidates = [
    rec.activityId,
    rec.activityid,
    rec.id,
    rec.Id,
    rec.microsoft_mail_id,
  ];
  const found = candidates.find((v) => typeof v === "string" && v.length > 0)
    ?? candidates.find((v) => typeof v === "number");
  return found != null ? String(found) : "";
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
