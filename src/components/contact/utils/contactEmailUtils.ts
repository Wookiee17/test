import { API_BASE_URL } from "@/lib/utils";

/**
 * Shared helpers for combining a contact's MULTIPLE email addresses when querying
 * the email (F9F0A1B2) and past-meeting (ADF2E767) APIs.
 *
 * Background: a contact can have several addresses (primary `data.email` plus
 * `data.email_ids[]`). The emails API accepts a server-side `&contactEmails=`
 * list, but the meetings API only filters by a single `emailId=` — so meetings
 * must be combined client-side (fetch per email, merge + dedupe).
 */

interface ContactEmailSource {
  email?: string | null;
  email_ids?: Array<{ email_address?: string | null; is_active?: boolean | null }> | null;
}

/**
 * Build the de-duplicated list of a contact's email addresses, primary first.
 * Inactive addresses (is_active === false) are excluded; everything else is kept.
 */
export function buildContactEmailList(
  data?: ContactEmailSource | null,
  fallback?: string
): { primary: string; all: string[] } {
  const primary = (data?.email || fallback || "").trim();
  const fromIds = (data?.email_ids ?? [])
    .filter((e) => e?.is_active !== false)
    .map((e) => (e?.email_address || "").trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const all: string[] = [];
  for (const e of [primary, ...fromIds]) {
    if (!e) continue;
    const key = e.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    all.push(e);
  }
  return { primary, all };
}

/**
 * The `&contactEmails=` query suffix for the emails API: the additional addresses
 * (everything except the primary), de-duped. Returns "" when there are none.
 */
export function buildContactEmailsParam(primary: string, all: string[]): string {
  const additional = all.filter((e) => e.toLowerCase() !== primary.toLowerCase());
  if (additional.length === 0) return "";
  return `&contactEmails=${encodeURIComponent(additional.join(","))}`;
}

/**
 * A stable cache key for an email set, primary first then the rest sorted, so the
 * IndexedDB-cached card data is keyed by the exact set of addresses queried.
 */
export function buildEmailSetCacheKey(primary: string, all: string[]): string {
  const additional = all
    .filter((e) => e.toLowerCase() !== primary.toLowerCase())
    .map((e) => e.toLowerCase())
    .sort();
  return [primary, ...additional].filter(Boolean).join("|");
}

interface RawMeetingsResponse {
  events?: unknown[];
  data?: unknown[];
  hasMore?: boolean;
  crmProviderId?: unknown;
  totalEvents?: unknown;
}

export interface MergedMeetings {
  events: Record<string, unknown>[];
  hasMore: boolean;
  crmProviderId?: string;
  totalEvents: number;
}

function meetingKey(m: Record<string, unknown>): string {
  return String(m.id ?? m.eventid ?? "");
}

/**
 * Fetch past meetings (ADF2E767) for EACH email address and merge + dedupe the
 * results by event id. The meetings API only filters by a single `emailId=`, so
 * combining across a contact's addresses must happen here on the client.
 */
export async function fetchPastMeetingsAcrossEmails(opts: {
  emails: string[];
  pageSize: number;
  signal?: AbortSignal;
}): Promise<MergedMeetings> {
  const { emails, pageSize, signal } = opts;
  const authToken = localStorage.getItem("authToken") || "";
  const unique = Array.from(
    new Set(emails.map((e) => e.trim()).filter(Boolean).map((e) => e.toLowerCase()))
  );

  const responses = await Promise.all(
    unique.map(async (email): Promise<RawMeetingsResponse> => {
      const res = await fetch(
        `${API_BASE_URL}/ADF2E767?emailId=${encodeURIComponent(email)}&page=1&pageSize=${pageSize}`,
        {
          headers: { authToken, "content-type": "application/json" },
          signal,
        }
      );
      if (res.status === 404) return { events: [], hasMore: false };
      if (!res.ok) throw new Error(`Meetings API error: ${res.status}`);
      return (await res.json()) as RawMeetingsResponse;
    })
  );

  const seen = new Set<string>();
  const events: Record<string, unknown>[] = [];
  let hasMore = false;
  let crmProviderId: string | undefined;

  for (const json of responses) {
    hasMore = hasMore || !!json.hasMore;
    if (!crmProviderId && typeof json.crmProviderId === "string") {
      crmProviderId = json.crmProviderId;
    }
    const list = (json.events || json.data || []) as Record<string, unknown>[];
    for (const m of list) {
      const key = meetingKey(m);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      events.push(m);
    }
  }

  return { events, hasMore, crmProviderId, totalEvents: events.length };
}
