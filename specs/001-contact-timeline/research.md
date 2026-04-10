# Research: Contact Unified Timeline Feed

**Branch**: `001-contact-timeline` | **Date**: 2026-04-10

---

## Decision 1: Data Merging Strategy

**Decision**: Client-side merge of 3 API responses into a single sorted `TimelineActivityItem[]` array inside `useContactTimelineData` hook.

**Rationale**: All 3 APIs are independent, return data for the same contact, and no backend changes are in scope. Client-side merge is the simplest approach — fetch in parallel, normalize to common shape, sort by timestamp.

**Alternatives considered**:
- Server-side unified endpoint: Would require backend work, out of scope
- Sequential fetching: Slower; parallel is better for UX
- TanStack Query: Existing cards use the `useContactCardData` hook (IndexedDB-backed); staying consistent with that pattern avoids introducing a mixed caching strategy

---

## Decision 2: Common Activity Item Shape

**Decision**: Normalize all sources to a `TimelineActivityItem` discriminated union type:

```typescript
type TimelineActivityItemType =
  | 'interaction'    // from 1F26265E / B9C4E2A7 — DMs, calls, voice, video, email log, meeting log
  | 'email-card'     // from F9F0A1B2 — rich email card
  | 'meeting-card'   // from ADF2E767 — rich meeting card
  | 'upcoming-meeting' // future: upcoming meetings API

interface TimelineActivityItem {
  id: string;
  type: TimelineActivityItemType;
  timestamp: string; // ISO 8601
  payload: InteractionHistoryEntry | TimelineEntry | RawEmail | Meeting;
}
```

**Rationale**: Discriminated union enables type-safe rendering switch in `ContactTimelineFeed`. Each `payload` is the original API response — no data loss, no transformation complexity.

**Alternatives considered**:
- Flat interface with optional fields: Leads to excessive undefined checks; discriminated union is safer with TypeScript
- Single normalized object: Loses type-specific fields needed for rich rendering

---

## Decision 3: Scroll Container & Height

**Decision**: `ContactTimelineFeed` uses `flex flex-col h-full` on the outer wrapper and `flex-1 min-h-0 overflow-y-auto` on the scroll container.

**Rationale**: This is the established pattern in SalesLife for filling a parent container without a fixed max-height (confirmed from `001-fix-meetings-overflow` PR). The masonry column is flex-col by default via react-masonry-css; setting `h-full` on the card and `flex-1 min-h-0` on the scroll area fills the tab height correctly.

**Alternatives considered**:
- Fixed `max-h-[calc(100vh-Xpx)]`: Brittle, breaks at different viewport sizes
- `overflow-y-auto` without `min-h-0`: Doesn't respect flex parent correctly

---

## Decision 4: Infinite Scroll Trigger

**Decision**: Reuse the ref-based scroll listener pattern from `ContactEmailsCard` (80px threshold from bottom triggers `loadMoreEmails()`).

**Rationale**: This pattern is already battle-tested in the codebase. The scroll listener attaches to the timeline's scroll container ref, checks `scrollHeight - scrollTop - clientHeight < 80`, and calls `loadMoreEmails()` which fetches the next page of emails from `F9F0A1B2`. Meetings pagination is lower priority (only 10 loaded initially; "view all" via existing modal).

**Alternatives considered**:
- IntersectionObserver: More modern but adds complexity; ref-based scroll is simpler and already proven here

---

## Decision 5: WebSocket Integration

**Decision**: Call `useWebSocket({ onContactUpdated: handleRealtimeContactUpdate })` inside `useContactTimelineData`. On update, increment a `reloadToken` to trigger a fresh fetch of all 3 sources.

**Rationale**: Mirrors exactly what `InteractionHistoryCard` does today. The `useWebSocket` hook is already set up in the project and handles SignalR connection lifecycle. No new WebSocket infrastructure needed.

**Alternatives considered**:
- Polling: Inefficient; WebSocket already available
- Lift WebSocket to ContactTabularView: Unnecessary; the hook is self-contained

---

## Decision 6: DMs Card Repositioning

**Decision**: Move `ContactDMsCard` render calls to the top of the right-side masonry columns in `getOutreachCards()` and `renderProspectingColumns()`. No changes to the DMs card component itself.

**Rationale**: User specifically requested DMs at the top of end columns. This is a render order change only — existing gating logic (`dmsEnabled && hasLinkedIn`) is preserved.

**Alternatives considered**:
- New tab for DMs: Out of scope, too large a change
- DMs inside the timeline feed: Rejected — DMs are in a separate card with its own pagination/state

---

## Decision 7: Upcoming Zone Implementation

**Decision**: `upcomingItems` is an empty array until the upcoming meetings API is integrated. The `TimelineUpcomingSeparator` and the upcoming section render only when `upcomingItems.length > 0`. No stub or placeholder is shown to users.

**Rationale**: FR-008 explicitly states the upcoming section must be hidden when no upcoming activities exist. FR-013 requires architectural readiness. The empty array approach achieves both: the UI zones exist in code, but nothing renders.

**Alternatives considered**:
- "Coming soon" placeholder: Rejected (FR-008 says no placeholder)
- Skip upcoming zone entirely until API ready: Rejected (FR-013 requires architectural readiness now)
