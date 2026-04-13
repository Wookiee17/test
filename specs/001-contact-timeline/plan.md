# Implementation Plan: Contact Unified Timeline Feed

**Branch**: `001-contact-timeline` | **Date**: 2026-04-10 | **Spec**: [spec.md](./spec.md)

---

## Summary

Replace the three standalone masonry cards (`InteractionHistoryCard`, `ContactEmailsCard`, `ContactPastMeetingsCard`) and their toggle slider with a single `ContactTimelineFeed` component. The feed merges interaction history entries (DMs, calls, voice notes, video notes, emails, meetings) from the existing timeline APIs with richer email cards and meeting cards from their dedicated APIs — all sorted by timestamp. An "Upcoming" zone with a dotted separator sits at the top, hidden until the upcoming meetings API is available. The feed stays in a masonry column, fills the full tab height, subscribes to WebSocket updates, and shows skeleton rows while loading.

---

## Technical Context

**Language/Version**: TypeScript 5 (strict: false)
**Primary Dependencies**: React 18, shadcn/ui (Radix), Tailwind CSS 3, Lucide React, react-masonry-css, Microsoft SignalR (`useWebSocket` hook), IndexedDB custom wrapper (`useContactCardData`)
**Storage**: IndexedDB database "saleslife" via `useContactCardData` hook — TTL-based caching per card type
**Testing**: Playwright E2E
**Target Platform**: Web browser (React SPA, Vite 5 + SWC)
**Project Type**: Frontend web application — UI component feature
**Performance Goals**: Feed interactive within 1 second for cached contacts; fresh fetch non-blocking (cached data shown first, stale-while-revalidate pattern)
**Constraints**: No axios (native fetch only), no new Context providers, shadcn/ui only (no new UI libraries), `authToken` header on all requests, strict: false TypeScript
**Scale/Scope**: Single contact detail page; up to ~200 activity items per contact across 3 API sources

---

## Constitution Check

No project constitution exists (template only). No gates to evaluate.

---

## Project Structure

### Documentation (this feature)

```text
specs/001-contact-timeline/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/           ← Phase 1 output (UI contracts)
├── checklists/
│   └── requirements.md  ← quality checklist
└── tasks.md             ← Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/components/contact/
├── cards/
│   ├── InteractionHistoryCard.tsx       ← REMOVE (replaced by ContactTimelineFeed)
│   ├── ContactEmailsCard.tsx            ← DEMOTE (no longer standalone masonry card; logic reused in hook)
│   ├── ContactPastMeetingsCard.tsx      ← DEMOTE (no longer standalone masonry card; logic reused in hook)
│   ├── ContactDMsCard.tsx               ← KEEP (repositioned to top of end columns)
│   └── ContactTimelineFeed.tsx          ← NEW: main unified timeline card
├── timeline/                            ← NEW: co-located sub-components
│   ├── TimelineEmailCard.tsx            ← NEW: compact email row
│   ├── TimelineMeetingCard.tsx          ← NEW: compact meeting row
│   ├── TimelineInteractionItem.tsx      ← NEW: DM/call/voice/video note row
│   ├── TimelineUpcomingSeparator.tsx    ← NEW: dotted "Upcoming" divider
│   └── TimelineSkeletonRows.tsx         ← NEW: skeleton loading rows
├── hooks/
│   ├── useContactCardData.ts            ← KEEP (unchanged)
│   └── useContactTimelineData.ts        ← NEW: merges all 3 API sources
└── ContactTabularView.tsx               ← MODIFY: remove old cards, add ContactTimelineFeed, reposition DMs
```

**Structure Decision**: Frontend-only feature. All new files co-located inside the existing `src/components/contact/` domain folder following the project's pattern (cards/, timeline/ sub-dirs, hooks/).

---

## Phase Roadmap

### Phase 1 — Data Hook & Skeleton (Foundation)

**Goal**: Fetch and merge all 3 API sources; show skeleton while loading.

**Tasks**:
1. Create `useContactTimelineData` hook
   - Fetches `1F26265E/{contactId}` (interaction history) and `B9C4E2A7?contactId=` (timeline entries) in parallel with existing patterns
   - Fetches `F9F0A1B2?contactEmail=&page=1&pageSize=20` (emails) using `useContactCardData`
   - Fetches `ADF2E767?emailId=&page=1&pageSize=10` (past meetings) using `useContactCardData`
   - Normalizes all results into a common `TimelineActivityItem[]` shape
   - Sorts merged array by timestamp descending
   - Splits into `pastItems[]` and `upcomingItems[]` by comparing timestamp to `Date.now()`
   - Exposes: `{ pastItems, upcomingItems, isLoading, errors, loadMoreEmails, hasMoreEmails }`
   - WebSocket: reuses `useWebSocket({ onContactUpdated })` to trigger refresh on contact update events
2. Create `TimelineSkeletonRows.tsx`
   - Renders 5 placeholder rows (icon circle + two text bars) using Tailwind animate-pulse
   - Used as the loading state for the entire feed

**Gate**: Hook fetches all sources, merges correctly, exports clean typed data.

---

### Phase 2 — Item Components

**Goal**: Build the three row types and the separator.

**Tasks**:
1. `TimelineInteractionItem.tsx`
   - Props: `item: InteractionHistoryEntry | TimelineEntry`
   - Displays: type icon (Lucide/Fluent), activity text/type label, relative timestamp
   - Color coding by type: email=#EF4444, meeting=#8B5CF6, dm=#06B6D4, call=#EC4899, voice=#10B981, video=#F59E0B
   - Non-clickable (interaction history items link to no detail)

2. `TimelineEmailCard.tsx`
   - Props: `email: RawEmail; onOpen: (email: RawEmail) => void`
   - Displays: direction badge (sent/received), subject (truncated 60 chars), sender name, relative date
   - Thread reply count badge if `email.replies?.length > 0`
   - Click → calls `onOpen(email)` which opens existing email detail dialog
   - Uses Mail icon (Lucide), `text-red-500` accent

3. `TimelineMeetingCard.tsx`
   - Props: `meeting: Meeting; onOpen: (meeting: Meeting) => void`
   - Displays: Calendar icon, subject (truncated), formatted date, attendee count, "Online" badge if `onlinemeetinglink` present
   - Click → calls `onOpen(meeting)` which opens existing `MeetingDetailsPopup`
   - Uses `text-purple-500` accent

4. `TimelineUpcomingSeparator.tsx`
   - Renders: dotted horizontal line with centered "Upcoming" text label
   - Tailwind: `border-t border-dashed border-muted-foreground/30` with label overlay
   - Only rendered when `upcomingItems.length > 0`

**Gate**: Each component renders correctly with mock data in isolation.

---

### Phase 3 — Feed Container

**Goal**: Assemble the full `ContactTimelineFeed` component.

**Tasks**:
1. Create `ContactTimelineFeed.tsx`
   - Props: `contactId: string; contactEmail?: string; outreachCooldown?: string`
   - Uses `useContactTimelineData(contactId, contactEmail)`
   - Loading state: renders `<TimelineSkeletonRows />`
   - Upcoming zone: renders `upcomingItems.map(...)` items above separator (hidden if empty)
   - Separator: `<TimelineUpcomingSeparator />` (conditional)
   - Past zone: renders `pastItems.map(...)` items below separator
   - Routing by type:
     - `type === 'email-card'` → `<TimelineEmailCard />`
     - `type === 'meeting-card'` → `<TimelineMeetingCard />`
     - all others → `<TimelineInteractionItem />`
   - Infinite scroll: scroll listener triggers `loadMoreEmails()` on near-bottom
   - Empty state: "No activity recorded yet" when both arrays empty and not loading
   - Partial failure: renders whichever sources succeeded; shows inline error badge for failed source
   - Card wrapper: `flex flex-col h-full` — height fills masonry column (no max-h cap)
   - Email detail: manages `selectedEmail` state → passes to existing email dialog
   - Meeting detail: manages `selectedMeeting` state → passes to existing `MeetingDetailsPopup`

**Gate**: Feed renders all item types, separator shows/hides, skeleton shows during load, empty state works.

---

### Phase 4 — Integration into ContactTabularView

**Goal**: Wire the new feed into the contact page, remove old cards, reposition DMs.

**Tasks**:
1. Remove from `ContactTabularView.tsx`:
   - Import of `InteractionHistoryCard`
   - All 3 render sites of `InteractionHistoryCard` (lines ~2659, ~2827, ~2045)
   - Import of `ContactEmailsCard`
   - All 3 render sites of `ContactEmailsCard` (lines ~2073, ~2403)
   - Import of `ContactPastMeetingsCard`
   - All 3 render sites of `ContactPastMeetingsCard` (lines ~2665, ~2838, ~2414)
   - `showTimeline` and `setShowTimeline` state variables
   - `interactionHistoryEnabled` flag (or repurpose as `timelineFeedEnabled`)

2. Add `ContactTimelineFeed` in each location where `InteractionHistoryCard` was rendered:
   ```tsx
   {contactCards.some(c => c.name === "Interaction History") && selectedContactId && (
     <ContactTimelineFeed
       contactId={selectedContactId}
       contactEmail={contactData?.data?.email || email}
       outreachCooldown={outreachCooldown}
     />
   )}
   ```

3. Reposition `ContactDMsCard` to top of end (right-side) masonry columns:
   - In `getOutreachCards()` and `renderProspectingColumns()`, move DMs card rendering before other cards in the right column group
   - Ensure the `dmsEnabled && hasLinkedIn` gate conditions are preserved

4. Update card config name registration if needed (keep "Interaction History" name to avoid breaking existing admin config)

**Gate**: Contact page loads without console errors; no old cards visible; new feed renders in their place; DMs at top of right columns.

---

### Phase 5 — Polish & Upcoming Stub

**Goal**: Final styling, responsive layout, upcoming zone is properly stubbed.

**Tasks**:
1. Verify card height fills full tab content area:
   - `ContactTimelineFeed` wrapper: `className="flex flex-col h-full"`
   - Scroll container: `className="flex-1 min-h-0 overflow-y-auto"`
2. Confirm `react-masonry-css` column height works correctly with flex-fill card
3. Upcoming zone stub: `upcomingItems` always empty until API wired — separator hidden automatically
4. Add `cardType: "contactTimeline"` IndexedDB cache key to the hook
5. Visual QA across breakpoints (desktop 3-col, tablet 2-col, mobile 1-col)

**Gate**: No layout overflow, no console errors, DMs repositioned, upcoming zone hidden.

---

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Component location | `src/components/contact/timeline/` | Co-location pattern; keeps domain together |
| Data merging | Client-side in `useContactTimelineData` | 3 independent APIs; no backend changes needed |
| No deduplication | Show all items (interaction + rich cards) | User requested; they represent different data layers |
| Old card removal | Full removal from masonry | FR-011 explicitly requires removal |
| DMs repositioning | Top of right masonry columns | User instruction; DMs remain separate from timeline |
| Upcoming zone | Hidden stub (no API yet) | FR-013: UI-first, data integration later |
| WebSocket | Reuse `useWebSocket` hook | Existing infrastructure, no new dependency |
| Height | `flex-1 min-h-0 overflow-y-auto` | Fills tab height without fixed max-h, matches project pattern |
| Loading | Skeleton rows (not spinner) | Consistent with project's existing skeleton components |
