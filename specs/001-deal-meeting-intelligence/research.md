# Phase 0 Research — Deal Meeting Intelligence

**Feature**: SAL-317 — Deal Meeting Intelligence (Aggregated Meeting Synthesis on Deal Page)
**Date**: 2026-05-12
**Status**: All open NEEDS-CLARIFICATION items from `/specify` and `/clarify` are resolved.

---

## R1. Reusable API: `B2E4C812` (deal-level meeting prep / synthesis)

- **Decision**: Use the existing `GET {CORE_API_BASE_URL}/B2E4C812?deal_id={dealId}` endpoint as-is. No new endpoint, no backend work.
- **Rationale**: Endpoint is already in production (consumed by `MeetingDetail.tsx` lines 2144–2171 for upcoming-meeting prep summaries) and the Jira ticket explicitly says "full reuse of the logic used for meeting preparation." Same endpoint, same `deal_id` parameter, same response envelope.
- **Alternatives considered**:
  - **Per-meeting fan-out** (call `41CD5091` for each meeting and aggregate client-side) — rejected: not the "meeting preparation" logic the ticket references, scales poorly, and duplicates server-side work.
  - **New deal-summary endpoint** — rejected: ticket says no new AI summarization logic and the existing endpoint already supports `deal_id`.

### Response contract (already-shipped shape)

```ts
type PrepActionItem = {
  text: string;
  owner: "rep" | "customer";
  due_date: string | null;
};

type PrepSummary = {
  overview?: string[];
  open_action_items?: PrepActionItem[];
  unanswered_questions?: string[];
  talking_points?: string[];
  watch_outs?: string[];
};

type DealMeetingSynthesisResponse = {
  status: string;
  message: string;
  data: {
    id: string;
    version: number | string;
    source: unknown;          // assumed to carry meeting count — confirmed at impl time
    summary: PrepSummary;
    created_at: string;
  };
};
```

- **Request**: `GET` with headers `accept: application/json` and `authToken: <localStorage authToken>`. No body.
- **Base URL**: `CORE_API_BASE_URL` from `src/config/env.ts`.

---

## R2. UI Reuse Strategy — Extract Inline JSX into a Standalone Component

- **Decision**: Extract the inline "Meeting Preparation" JSX block in `src/components/meetings/MeetingDetail.tsx` (lines ~3047–3264, including the inline `PrepSummarySections` helper and the modal `<Dialog>`) into a new file `src/components/meetings/MeetingPreparationCard.tsx`. MeetingDetail then renders `<MeetingPreparationCard title="Meeting Preparation" data={prepSummary} loading={prepLoading} />`; DealView renders the same component with `title="Meeting Intelligence"` and props sourced from the new TanStack Query hook.
- **Rationale**: The block is currently a closure inside an IIFE — it cannot be reused without extraction. Extraction preserves visual + behavioral parity on the meeting page (a hard requirement) and gives DealView a clean reuse surface.
- **Alternatives considered**:
  - **Copy-paste the JSX into DealView** — rejected: two divergent copies, future bug-fix drift.
  - **Wrap the meeting-page version in a render-prop** — rejected: same outcome with more indirection.

### Component contract

```ts
type MeetingPreparationCardProps = {
  title: string;                       // "Meeting Preparation" | "Meeting Intelligence"
  data: PrepSummary | null;
  loading: boolean;
  error?: Error | null;                // null/undefined → no error; truthy → render inline error
  meetingCount?: number | null;        // null/undefined → omit "Based on N meetings" label
  onModalOpen?: () => void;            // fired when user opens the full-summary Dialog (used by DealView for analytics)
};
```

- Defaults preserve the meeting page's current behavior exactly.
- `meetingCount` defaults to `null` so MeetingDetail keeps its existing single-meeting context (no label).
- `error` defaults to `null` — meeting page's current call doesn't surface errors, so passing nothing keeps parity.

---

## R3. Server-State Caching — TanStack Query

- **Decision**: TanStack Query v5 hook `useDealMeetingSynthesis(dealId)` keyed by `["dealMeetingSynthesis", dealId]`. Defaults: `staleTime: 60_000`, `refetchOnWindowFocus: true`, `refetchOnMount: "always"` when stale, `retry: 1`. Enabled gate: `!!dealId`.
- **Rationale**: CLAUDE.md mandates TanStack Query for server state. Stale-while-revalidate means re-entry to the Deal page paints the previous payload immediately (no loading flash) while a background refetch confirms freshness — satisfies FR-007 and the SC-001 < 3s target.
- **Alternatives considered**:
  - **Plain `useEffect` + `fetch`** (mirroring MeetingDetail today) — rejected: violates project convention, loading flash on each visit, no shared cache.
  - **TanStack Query + IndexedDB persistence** — rejected: overkill for a per-deal payload that already revalidates quickly; the project's IndexedDB layer is reserved for heavy/offline use cases per [src/utils/indexedDB.ts](../../src/utils/indexedDB.ts).
  - **Manual `staleTime: Infinity` + invalidate-on-action** — rejected: brittle; we don't have all the invalidation triggers in scope for this story.

### Hook contract

```ts
function useDealMeetingSynthesis(dealId: string | undefined): {
  data: PrepSummary | null;
  meetingCount: number | null;
  isLoading: boolean;     // initial load (no cached data)
  isFetching: boolean;    // any in-flight request (including background revalidation)
  error: Error | null;
};
```

- `meetingCount` derivation logic lives in the hook (one place to change later). Reads `response.data.source`: if it's an array → use `.length`; if it's a number → use it; otherwise → return `null` (label suppressed).

---

## R4. HTTP Error Semantics → UI State Mapping

- **Decision**: `2xx` with `data.summary` containing at least one non-empty array → populated state. `2xx` with `data.summary` entirely empty or null → empty state ("No preparation summary available yet."). Any `4xx` (including 404), `5xx`, or network/abort error → inline error state.
- **Rationale**: Defensive choice from `/clarify` Q4 = Option A. A 404 here means "endpoint reachable but the deal id is unknown to the synthesis service" — that's a real surprise the rep should see, not silently hidden. Empty state is reserved for "service explicitly said nothing is here yet."
- **Alternatives considered**: Treating 404 as empty state (rejected — masks integration issues), silent fall-through to empty state on all errors (rejected — would hide outages from reps).

---

## R5. Placement on DealView — Full-Width Row Above the 3-Column Grid

- **Decision**: Insert the new section as a full-width `<section>` directly between `<DealHeader />` and the existing 3-column grid (`grid-cols-1 lg:grid-cols-3 ...` around DealView.tsx:555). Spans the full container width.
- **Rationale**: `/clarify` Q1 = Option A. Matches the ticket's "appear prominently" UX directive. Keeps the 3-column grid untouched and avoids reshuffling existing cards.
- **Implementation note**: The card itself uses the same compact preview + Maximize2-expand pattern from the meeting page, so even at full width it remains visually consistent.

---

## R6. Analytics Events

- **Decision**: Two events via `trackEvent()` from `src/utils/tracking.ts`:
  - `deal_meeting_intelligence_viewed` — fires once per Deal page session when the section first renders a non-empty populated state. De-dup by tracking a `useRef` flag inside DealView (per-mount), reset on `dealId` change.
  - `deal_meeting_intelligence_expanded` — fires each time the user opens the full-summary Dialog from the Deal page. Wired via `onModalOpen` prop on `MeetingPreparationCard`.
  - Both events carry `{ dealId, meetingCount }`.
- **Rationale**: `/clarify` Q5 = Option B — minimum events to measure SC-002 (per-meeting click-through reduction) and engagement with the expand-to-modal interaction, without flooding PostHog with subsection-level events.
- **Alternatives considered**: Single impression event (rejected: no expand engagement signal), maximal detailed events (rejected: PostHog volume bloat).
- **Constraint**: Meeting page must NOT start firing these events — they are Deal-page-only. `MeetingPreparationCard` itself fires NO events; the parent (DealView) is responsible.

---

## R7. Accessibility

- **Decision**: Reuse the existing card's semantics. The card header is an `<h2>`-equivalent (matches current `<h2 className="text-xs font-semibold flex-1">`). The Maximize2 icon button has `aria-label="Open meeting preparation"` — update to `aria-label={`Open ${title}`}` so DealView reads as "Open Meeting Intelligence." Dialog already focuses-traps via Radix `Dialog` primitive. Loading skeletons preserve layout.
- **Rationale**: SC-004 requires zero new accessibility regressions. The current Dialog primitive is already WCAG 2.1 AA-compliant; the only meaningful change is the aria-label, which becomes dynamic via the title prop.
- **Alternatives considered**: Adding a `<section aria-labelledby="...">` wrapper — deferred unless QA flags it.

---

## R8. Things Explicitly Out of Scope (Confirmed)

- No backend changes — endpoint already exists.
- No new IndexedDB store, no new SignalR channel.
- No edit affordances on the Deal page.
- No auto-poll.
- No Company/Contact page surfacing (future story).
- No retry button on error state (FR-009 says OPTIONAL; v1 ships without it).

---

## Resolved Unknowns

All NEEDS-CLARIFICATION items from `/specify` and `/clarify` are resolved (5 questions answered in `/clarify`, 3 prior NEEDS-CLARIFICATION items resolved in `/specify`). Remaining implementation-time uncertainty (the shape of `data.source`) is bounded — the spec/plan both explicitly say "omit the count label if the data isn't suitable."
