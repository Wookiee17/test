# Data Model — Deal Meeting Intelligence

**Feature**: SAL-317
**Date**: 2026-05-12

This story does NOT introduce new persistent entities. All data flows through the existing `B2E4C812` API. The shapes below are TypeScript types the frontend consumes.

---

## Types Exported from `src/types/index.ts`

```ts
// AI-generated action item attached to a Meeting Preparation summary.
// Owner is the responsible party; due_date may be null when unknown.
export type PrepActionItem = {
  text: string;
  owner: "rep" | "customer";
  due_date: string | null;     // ISO-8601 date string, or null
};

// AI-generated Meeting Preparation summary payload.
// All fields are optional — the backend may omit any subset.
// An "empty" PrepSummary is one where every present array is empty.
export type PrepSummary = {
  overview?: string[];
  open_action_items?: PrepActionItem[];
  unanswered_questions?: string[];
  talking_points?: string[];
  watch_outs?: string[];
};

// Wire shape returned by GET {CORE_API_BASE_URL}/B2E4C812?deal_id=...
export type DealMeetingSynthesisResponse = {
  status: string;
  message: string;
  data: {
    id: string;
    version: number | string;
    source: unknown;            // shape of `source` confirmed at impl time; used to derive meetingCount
    summary: PrepSummary;
    created_at: string;         // ISO-8601 timestamp
  };
};
```

### Rationale for placing types in `src/types/index.ts`

`PrepActionItem` and `PrepSummary` are currently inline-declared inside `MeetingDetail.tsx`. Promoting them to the central type module:

1. Makes them importable by both `MeetingPreparationCard.tsx` and `useDealMeetingSynthesis.ts`.
2. Matches the project convention (other domain types live in `src/types/index.ts`).
3. Allows MeetingDetail.tsx to drop its inline type declarations after the extraction.

---

## Frontend View Model (computed, not persisted)

The hook `useDealMeetingSynthesis(dealId)` returns a flattened view-model the card can render directly:

```ts
export type DealMeetingSynthesisViewModel = {
  data: PrepSummary | null;
  meetingCount: number | null;     // null → header omits "Based on N meetings"
  isLoading: boolean;              // initial fetch with no cached data
  isFetching: boolean;             // any in-flight request, including background revalidation
  error: Error | null;             // any fetch failure (non-2xx, abort, network)
};
```

### Derivations

| Output field | Source | Rule |
|--------------|--------|------|
| `data` | `response.data.summary` | Pass-through when 2xx; `null` when error. |
| `meetingCount` | `response.data.source` | Array → `.length`. Number → as-is. Anything else → `null`. |
| `isLoading` | TanStack Query `isPending` | First-load only. |
| `isFetching` | TanStack Query `isFetching` | True during any in-flight request. |
| `error` | TanStack Query `error` | TanStack Query maps non-2xx and abort/network as `Error`. |

### Empty / Populated Distinction (consumer side, inside the card)

```ts
const hasPrep =
  (data?.overview?.length ?? 0) > 0 ||
  (data?.open_action_items?.length ?? 0) > 0 ||
  (data?.unanswered_questions?.length ?? 0) > 0 ||
  (data?.talking_points?.length ?? 0) > 0 ||
  (data?.watch_outs?.length ?? 0) > 0;
```

- `hasPrep === false && !loading && !error` → render empty state.
- `hasPrep === true` → render populated state.
- `loading && data === null` → render skeleton loading state.
- `error` → render inline error state.

This is the same `hasPrep` logic that already exists in `MeetingDetail.tsx` line ~3059 — preserved verbatim in the extracted card.

---

## State Transitions

```text
                         ┌────────────────┐
                         │   Idle (no     │
                         │   dealId yet)  │
                         └────────┬───────┘
                                  │ dealId becomes available
                                  ▼
                         ┌────────────────┐
   error  ◄──────────────│    Loading     │
   state                 │  (skeleton)    │
                         └────────┬───────┘
                                  │ 2xx response
                                  ▼
                  ┌───────────────┴───────────────┐
                  │                               │
                  ▼                               ▼
         ┌───────────────┐              ┌───────────────┐
         │ Empty state   │              │  Populated    │
         │  (text only)  │              │   state       │
         └───────────────┘              └───────┬───────┘
                                                 │
                                                 │ user clicks Maximize2
                                                 ▼
                                       ┌────────────────┐
                                       │  Modal open    │
                                       │  (full sections│
                                       │   via Radix    │
                                       │   Dialog)      │
                                       └────────────────┘
```

- Transitions are fully managed by TanStack Query state + the `hasPrep` derivation in the card. No new state machine introduced.
- Background revalidation (re-fetch while populated state is visible) does NOT transition back to Loading — the populated payload remains visible while the request is in-flight.

---

## Identity & Uniqueness

- A `DealMeetingSynthesisResponse` is uniquely keyed by `dealId` on the frontend (the TanStack Query cache key). The server-side `data.id` and `data.version` are returned in the payload but are not used by this feature.
- No client-side identity is stored or generated.

---

## Lifecycle

- The synthesis itself is regenerated server-side as meetings are added/edited. The frontend does NOT trigger this — it only fetches the latest available payload.
- No purge / eviction policy in this story (TanStack Query handles in-memory eviction via its default GC).
