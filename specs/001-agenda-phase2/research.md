# Research: Daily Agenda Phase 2 Enhancements

**Date**: 2026-04-07 | **Branch**: `001-agenda-phase2`

## Decision 1: CRM-to-Meeting Linking Mechanism

**Decision**: Use `meeting_times` array on each CRM item for association; match by ISO datetime string equality against meeting `start`/`end` fields.

**Rationale**: Confirmed from live API response. Each contact, account, and deal carries a `meeting_times: [{start, end}]` array. A CRM item is active if any slot's `end` >= `Date.now()`. No `meetingId` foreign key exists.

**Alternatives considered**: meetingId FK (not present), server-side filtering (would require new API endpoint — out of scope).

---

## Decision 2: Filter Evaluation Timing

**Decision**: Evaluate hide-past filter synchronously at render time using `new Date()`. No `useEffect` timer, no `setInterval`.

**Rationale**: User confirmed Option A. The filter is a pure function applied during render. Items disappear on next page load/navigation. No real-time reactivity needed.

**Alternatives considered**:
- Minute-based timer (`setInterval`) — adds complexity, causes mid-session re-renders; rejected.
- Manual refresh only — too coarse; rejected.

---

## Decision 3: Meeting Card Visibility After End Time

**Decision**: Hide the meeting card itself (not just CRM context) once `end` time passes.

**Rationale**: User confirmed Option B. The agenda should show only active and upcoming activity. Past meetings are irrelevant noise.

**Alternatives considered**:
- Keep meeting card, hide CRM only (FR-003 originally) — rejected by user.
- Dim/strike-through past meetings — not requested.

---

## Decision 4: Fail-Safe for Missing/Malformed `end` Field

**Decision**: If `meeting.end` is absent or fails `new Date()` parsing (returns `NaN`), treat the meeting as active (show it).

**Rationale**: FR-004 from spec. Hiding valid data due to a parsing failure would be worse than showing stale data.

**Implementation note**: `isNaN(new Date(end).getTime())` detects invalid dates reliably across browsers.

---

## Decision 5: 5-Item Cap Implementation Pattern

**Decision**: Use Tailwind `max-h` set to exactly 5× item height + gap, combined with `overflow-y-auto scrollbar-none` on the list wrapper. No JavaScript count truncation — CSS constrains the viewport; all items remain in the DOM and are scrollable.

**Rationale**: Meeting cards are `h-14` (~56px) with `gap-2` (8px). 5 items = 5×56 + 4×8 = 312px → `max-h-[312px]`. CRM rows are `py-1` (~32px) with `gap-1` (4px). 5 items = 5×32 + 4×4 = 176px → `max-h-[176px]`. These are approximate; exact values confirmed during implementation.

**Alternatives considered**: JS slice to 5 + "show more" button — adds interaction complexity; rejected. Virtual scroll — overkill for ≤20 items; rejected.

---

## Decision 6: Deal Logo — No Code Change Needed in CrmPanel

**Decision**: Deal logo (`logo` field) is already mapped to `pic` in `CrmPanel.tsx` line 90: `pic: (d.logo as string) || null`. `CrmRow` renders `<img>` when `pic` is truthy. The only missing piece is the TypeScript type update in `types.ts` (`meeting_times` field addition). No render logic change needed for logos.

**Rationale**: Confirmed by reading existing `CrmPanel.tsx`. The `AgendaDeal` type already has `logo?: string | null`. The mapping already works. This is purely a type completeness + API field confirmation.

**Alternatives considered**: New `DealRow` component with different layout — not needed since `CrmRow` already handles logo/pic pattern consistently.

---

## Decision 7: `agendaUtils.ts` — New Shared Utility File

**Decision**: Create `src/components/askVivi/home/agendaUtils.ts` with two exported pure functions:
- `isPastMeeting(end: string | undefined): boolean` — returns `true` if `end` is a valid past datetime
- `hasActiveMeetingTime(meetingTimes: { start: string; end: string }[] | undefined): boolean` — returns `true` if at least one slot's `end` >= now

**Rationale**: Both `MeetingsPanel` and `CrmPanel` need time-based filtering. Centralising in a utility avoids duplication and makes the logic unit-testable.

**Alternatives considered**: Inline filter in each component — leads to duplication and divergence risk; rejected.

---

## Decision 8: AskViviHome Card Height

**Decision**: Replace `min-h-[200px]` on the 4 panel grid cards with `min-h-0` (or remove entirely) so cards shrink to content.

**Rationale**: FR-008 and SC-005 require dynamic height. The current `min-h-[200px]` prevents cards from shrinking below 200px regardless of content. Removing it lets the card grow only as tall as its filtered items require.

**Alternatives considered**: Keep min-h and add max-h — causes cards to be too tall when few items remain; rejected.
