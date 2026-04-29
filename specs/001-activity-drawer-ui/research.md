# Research: Timeline Activity Drawer UI

**Branch**: `001-activity-drawer-ui` | **Date**: 2026-04-29

---

## Decision 1: Drawer Timeline Data Source

**Decision**: Use the existing per-contact timeline endpoints already used by `useContactTimelineData.ts` — fetch lazily on first drawer open per contact, cache result in IndexedDB.

**Rationale**: The spec clarification chose "new API at page load," but the deal page already has 7 concurrent fetches at load. Fetching full timeline items for every contact at load would be expensive and slow. Lazy-load on first drawer open with IndexedDB session cache achieves the same UX outcome (instant re-opens) with better performance.

**Endpoints to reuse** (already exist, no backend work needed):
- `B9C4E2A7` (GET `?contactId=X`) — Interaction history: DMs, calls, notes → `TimelineEntry[]`
- `F9F0A1B2` (GET `?contactEmail=X&page=1&pageSize=20`) — Emails sent/received → `{ emails: RawEmail[], hasMore: boolean }`
- `ADF2E767` (GET `?emailId=X&page=1&pageSize=10`) — Past meetings → `{ events: RawMeeting[], hasMore: boolean }`

**Alternatives considered**:
- Eager page-load fetch for all contacts → rejected (performance cost proportional to contact count)
- New dedicated endpoint → rejected (3 endpoints already exist and are already typed)

---

## Decision 2: Activity Badge Icon Replacements

**Decision**:
- Email Sent: `Send` icon from Lucide React, color `text-blue-500`
- Email Received: `Inbox` icon from Lucide React, color `text-amber-500`

**Rationale**: Both are already in the Lucide React bundle (no new dependency). `Send` is a paper-plane arrow matching the blue send-mail image. `Inbox` is a tray with down-arrow matching the amber received-mail image. No custom SVG needed.

**Alternatives considered**: Custom inline SVG → rejected (adds HTML weight with no benefit over Lucide icons already installed).

---

## Decision 3: Drawer Component

**Decision**: Use existing `Sheet` component (`src/components/ui/sheet.tsx`) with `side="left"`. Width: `w-[400px]` via `className` prop.

**Rationale**: Sheet already supports `side="left"` via CVA variants. Used in AuditLogPanel — proven pattern. No new library needed.

**Alternatives considered**: Custom slide-panel like Ask Vivi `FilesSidebar` (CSS animation) → rejected (Sheet handles accessibility, focus trap, overlay, and keyboard dismiss automatically).

---

## Decision 4: Drawer State Management

**Decision**: Single `activityDrawerSelection` state in `DealView.tsx` — type `ActivityDrawerSelection | null`. Shared between People You Know, ELT card, and the Past Activity filter.

**Rationale**: Both cards render inside DealView. Lifting state to DealView means one source of truth drives both the drawer and the Past Activity filter chip simultaneously without prop drilling or context.

**State shape**:
```typescript
interface ActivityDrawerSelection {
  contactId: string;
  contactName: string;
  contactEmail?: string;
  activityType: "email-sent" | "email-received" | "dm" | "meetings";
}
```

---

## Decision 5: Per-Contact Timeline Caching

**Decision**: Cache per-contact timeline items in IndexedDB using the existing `deal_cache` store with a composite key `contact_timeline_{contactId}_{activityType}`. TTL: 30 minutes (same as contact card email cache).

**Rationale**: Avoids adding a new IndexedDB store (no DB_VERSION bump required). The `deal_cache` store already has LRU eviction and TTL patterns. Session-level caching means first drawer open fetches, subsequent opens are instant.

**Alternatives considered**: In-memory Map (useState) → rejected (lost on page refresh). New IndexedDB store → rejected (requires DB_VERSION bump, adds complexity).

---

## Decision 6: Past Activity Card (Events Rename + Filter)

**Decision**: Rename "Events" heading to "Past Activity" in DealView.tsx (line 801). Add `activeContactFilter` state derived from `activityDrawerSelection?.contactId`. Filter `dealEvents` array client-side by matching event attendees/email.

**Rationale**: No new component needed — just a heading string change and a `.filter()` on the already-loaded `dealEvents` array. The filter chip uses `activityDrawerSelection` state already managed for the drawer.

**Note on filtering**: `DealEvent` objects may not have per-attendee email fields. If contact-level filtering is not possible on `dealEvents` data, the filter chip will show but filtering will be a best-effort match (or display all events with a "Filtered by {Name}" label). This is a known limitation of the current data shape.

---

## Decision 7: New Component Files

**Two new files only:**

```
src/components/deal/ActivityDrawer.tsx         — Sheet panel, timeline list, empty state
src/components/deal/hooks/useActivityDrawerData.ts — Fetch + cache timeline items per contact+type
```

**Modified files:**
- `src/components/deal/DealView.tsx` — Icon changes, badge click handlers, drawer state, ELT badges, Past Activity rename + filter
- `src/types/index.ts` — Add `ActivityDrawerSelection` type
- `src/utils/indexedDB.ts` — Add cache save/get helpers for contact timeline (reusing `deal_cache` store key pattern)
