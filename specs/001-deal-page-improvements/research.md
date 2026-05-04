# Research: SAL-232 Deal Page Improvements

## Existing Code Analysis

### Past Activities (current)
- **Current API**: `GET /8BDAE210?id={dealId}` — returns deal-level HubSpot engagement records (NOTE, TASK, EMAIL types)
- **Current display**: Timeline with 3 initial items, "show all" modal with full list
- **Problem**: Generic deal activities, not contact-specific communication history

### Activity Drawer (current)
- **API**: `GET /117FED7D?dealId={dealId}&contactIds={id}&page={p}&pageSize=15&types={type}`
- **Hook**: `useActivityDrawerData.ts` — handles fetch, cache (IndexedDB), pagination, email direction filtering
- **Types**: `"email-sent" | "email-received" | "dm" | "meetings"` → maps to API params `"email" | "dm" | "meeting"`
- **Email direction filtering**: client-side after fetch (direction field: sent/outbound vs received/inbound)
- **Item detail**: `GET /CCE0B007/{source}/{typeEnum}/{id}`
- **Component**: `ActivityDrawer.tsx` — currently a 300px slide-in sidebar (`slide-in-from-right`)

### People You Know
- **API**: `GET /43EDAF7F?domain={domain}&x-client=saleslife`
- **Contact activity stats**: `GET /E2C9D4F1?contactIds={csv}` → `{ emailSent, emailReceived, eventsScheduled, dmsSent }`
- **Data**: `peopleYouKnow` array in `useDealCache`, each item has `id`, `name`, `email`, `title`, `role`, `persona`, `profile_pic`
- **Click handler**: Currently opens `activityDrawerSelection` state → triggers `ActivityDrawer`

### DealHeader
- **File**: `src/components/deal/DealHeader.tsx`
- **Current height**: `h-16` fixed bar
- **Org chart click**: `handleOrgChartClick` in DealView calls `navigate('/a/{companyId}/orgChart?view=my-org&domain=...')` — navigates away from deal

### Deal Overview card (masonry)
- Shows: Deal Name, Deal Size, Create Date, Stage, Description, Estimated Close Date
- Rendered as first card in masonry grid — DealView.tsx line 586

### ActivityDrawer structure
- `ActivityDrawer` component = sidebar container + `TimelineList` + `ItemDetailModal`
- `ItemDetailModal` already uses shadcn/ui `Dialog` — can be reused
- `TimelineList` is a shared sub-component that renders timeline items

---

## Decisions

### Decision 1: Past Activities data fetch strategy
**Decision**: Create `usePastActivities` hook that mirrors `useActivityDrawerData` but accepts `contactIds: string[]` (multiple) and optional `activityType` filter. Fetches with all contact IDs as CSV, applies AND logic for combined filters.
**Rationale**: Reuses existing API endpoint and mapping logic. Progressive loading (start fetching when first contactId available, re-fetch when contactIds array grows).
**Alternatives considered**: Separate fetch per contact then merge client-side — rejected (too many parallel requests, ordering complex).

### Decision 2: ActivityDrawer → Modal
**Decision**: Replace the `<div className="w-[300px] ...slide-in-from-right">` wrapper in `ActivityDrawer.tsx` with a shadcn/ui `Dialog`/`DialogContent`. Keep `TimelineList`, `ItemDetailModal`, and `useActivityDrawerData` hook completely unchanged.
**Rationale**: Minimal change — only the outer container changes. The content (timeline, detail modal) is already correct.
**Alternatives considered**: New `ActivityModal` component — rejected (unnecessary duplication of working code).

### Decision 3: Deal Overview → Header
**Decision**: Add a second row to `DealHeader` below the current `h-16` bar. Show description and key fields (Create Date, Est. Close, Stage) in a compact row. Remove the Deal Overview card from the masonry grid.
**Rationale**: Header already receives deal data as props. Adding a second row keeps all deal context in one place without scrolling.
**Alternatives considered**: Collapsible — rejected per user requirement (always visible).

### Decision 4: Org Chart → new tab
**Decision**: Change `handleOrgChartClick` in `DealView.tsx` to call `onOrgChartClick` prop (same callback used for contacts) instead of `navigate()`. The tab system's `onOrgChartClick` handler already opens a tab.
**Rationale**: Already wired — `DealHeader` has `onOrgChartClick` prop, `DealView` has the handler. Just change navigation from `navigate()` to `window.open()` or call the existing tab-opening mechanism.
**Alternatives considered**: `window.open()` directly — acceptable fallback if tab system callback insufficient.

### Decision 5: "Show More" → Full list modal
**Decision**: Add a `PastActivitiesFullModal` component that opens when user clicks "Show More" from Past Activities card. Uses `useActivityDrawerData`-style pagination, passes down active filters.
**Rationale**: Consistent with existing activity detail pattern (Dialog). Keeps the card compact (5 items) with full browsing in modal.

### Decision 6: WIP Watermark
**Decision**: Wrap Deal Health and Deal Summary cards with a `relative` div + absolute-positioned semi-transparent overlay with "Work in Progress" text.
**Rationale**: CSS-only, zero risk to underlying component logic.

---

## No NEEDS CLARIFICATION items remaining
All technical decisions resolved from codebase analysis.
