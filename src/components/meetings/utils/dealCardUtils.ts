// Pure helpers used by the Meeting Deals card on MeetingDetail.tsx.
// Extracted so they can be unit-tested in isolation from the giant component.

/**
 * Format a deal amount for compact display.
 *   500000  -> "$500k"
 *   1_500000 -> "$1.5M"
 *   42      -> "$42"
 *   null/""  -> null (caller hides the row)
 */
export function formatDealSize(val: number | string | null | undefined): string | null {
  if (val === null || val === undefined || val === "") return null;
  const n = typeof val === "string" ? parseFloat(val) : val;
  if (isNaN(n)) return null;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}k`;
  return `$${n}`;
}

/**
 * Normalize a CRM stage label for display:
 *   "closedWon"        -> "Closed Won"
 *   "negotiation_step" -> "Negotiation Step"
 *   "DEMO"             -> "DEMO" (already upper, just trimmed)
 */
export function formatStage(s: string): string {
  return s
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_\-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export interface ResolveSelectedDealInput {
  hasDeal: boolean;
  hasMultipleDeals: boolean;
  defaultDealId: string | null;
  dealIds: string[];
  storedAssoc: string | null;
}

/**
 * Decide which deal ID should be marked as "selected" for a meeting.
 *
 * Priority (highest to lowest):
 *   1. localStorage `meetingDealAssociation_<id>` — user's optimistic pick.
 *   2. server-side `defaultDealId` — authoritative once persisted via B7E3A2D9.
 *   3. single-deal auto-pick when `hasMultipleDeals` is false.
 *   4. null — wait for the user to choose from the dropdown.
 */
export function resolveSelectedDealId(input: ResolveSelectedDealInput): string | null {
  const { hasDeal, hasMultipleDeals, defaultDealId, dealIds, storedAssoc } = input;
  if (!hasDeal || dealIds.length === 0) return null;
  if (storedAssoc && dealIds.includes(storedAssoc)) return storedAssoc;
  if (defaultDealId && dealIds.includes(defaultDealId)) return defaultDealId;
  if (!hasMultipleDeals && dealIds.length === 1) return dealIds[0];
  return null;
}
