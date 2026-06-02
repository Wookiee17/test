# Tasks: Contact Past Meetings Tabular View

**Branch**: `001-contact-past-meetings-tabular` | **Jira**: SAL-593  
**Input**: `specs/001-contact-past-meetings-tabular/`  
**Primary file**: `src/components/contact/cards/ContactPastMeetingsCard.tsx`

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to

---

## Phase 1: Setup

**Purpose**: Verify shared components are importable before making changes.

- [x] T001 Confirm `TimelineList` is exported from `src/components/deal/ActivityDrawer.tsx` (read the file, check export keyword)
- [x] T002 Confirm `ContactTimelineItem` is exported from `src/types/index.ts` (read the file, check the interface export)

**Checkpoint**: Both exports confirmed — safe to proceed with imports.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Add all new imports and the adapter function to `ContactPastMeetingsCard.tsx`. All user story phases depend on this.

**⚠️ CRITICAL**: Complete before any user story implementation.

- [x] T003 In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, add import: `import { TimelineList } from "@/components/deal/ActivityDrawer";`
- [x] T004 In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, add import: `import { ContactTimelineItem } from "@/types";`
- [x] T005 In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, add import: `import { useNavigate } from "react-router-dom";`
- [x] T006 In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, add the adapter function after the `PastMeetingsCacheData` interface:

  ```typescript
  function meetingToTimelineItem(meeting: Meeting): ContactTimelineItem {
    return {
      id: meeting.id,
      type: "meetings",
      timestamp: new Date(meeting.start).getTime(),
      subject: meeting.subject,
      preview: meeting.eventAttendees.length > 0
        ? `${meeting.eventAttendees.length} attendee${meeting.eventAttendees.length === 1 ? "" : "s"}`
        : undefined,
      fromName: meeting.eventAttendees.find(a => a.isorganizer)?.name
             ?? meeting.eventAttendees[0]?.name
             ?? undefined,
      providerId: meeting.eventid,
      source: 3,
      typeEnum: 3,
    };
  }
  ```

- [x] T007 In the component body of `ContactPastMeetingsCard`, add: `const navigate = useNavigate();`

**Checkpoint**: Imports and adapter in place — user story work can begin.

---

## Phase 3: User Story 1 — Inline Timeline Rendering (Priority: P1) 🎯 MVP

**Goal**: Replace the card grid with `TimelineList` showing up to 5 items.

**Independent Test**: Open any contact with past meetings → Prospecting Intelligence tab → Past Meetings section renders a vertical timeline list (not cards), max 5 items, no modal on load.

- [x] T008 [US1] In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, remove the `selectedMeeting` state: `const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null);`
- [x] T009 [US1] In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, replace the entire `<div className="space-y-3">` block (the `meetings.map(...)` card grid, lines ~136–178) with:

  ```tsx
  <TimelineList
    items={meetings.slice(0, 5).map(meetingToTimelineItem)}
    onItemClick={(item) => {
      if (item.id?.startsWith("CRM:")) return;
      navigate(`/m/${item.id}`);
    }}
  />
  ```

**Checkpoint**: Past Meetings section renders as a timeline list. Clicking an item navigates to `/m/:id`. No modal appears.

---

## Phase 4: User Story 2 — Click Navigates to Meeting Detail (Priority: P1)

**Goal**: Confirm click handler navigates correctly and no `MeetingDetailsPopup` remains.

**Independent Test**: Click a meeting in the timeline → URL changes to `/m/{meetingId}`. No popup appears.

- [x] T010 [US2] In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, remove the `<MeetingDetailsPopup ... />` JSX block (lines ~200–204)
- [x] T011 [US2] In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, remove the `import { MeetingDetailsPopup } from "../../meetings/MeetingDetailsPopup";` import line

**Checkpoint**: No `MeetingDetailsPopup` in the file. Clicking a meeting navigates correctly.

---

## Phase 5: User Story 3 — View All Meetings Button (Priority: P2)

**Goal**: Ensure "View All Meetings" button still appears and opens `MeetingsModal`.

**Independent Test**: With a contact where `hasMore=true`, the "View All Meetings" button is visible → clicking opens `MeetingsModal`.

- [x] T012 [US3] In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, verify the "View All Meetings" button condition is `{!loading && !error && meetings.length > 0 && hasMore}` — update if needed so it correctly shows when `hasMore === true`
- [x] T013 [US3] Confirm `<MeetingsModal ... />`, `isModalOpen` state, `handleViewAllClick`, and `handleCloseModal` are all still present and unchanged in `src/components/contact/cards/ContactPastMeetingsCard.tsx`

**Checkpoint**: "View All Meetings" button appears for contacts with more meetings. `MeetingsModal` opens on click.

---

## Phase 6: Polish & Cleanup

**Purpose**: Remove all dead code left over from the old card grid pattern.

- [x] T014 [P] In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, remove the `formatDate` helper function (was only used in the old card grid)
- [x] T015 [P] In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, remove the `formatTime` helper function (was only used in the old card grid)
- [x] T016 In `src/components/contact/cards/ContactPastMeetingsCard.tsx`, remove unused Lucide icon imports: `Clock` and `Users` (keep `Calendar` — used in section header)
- [x] T017 Run `npx tsc --noEmit` from repo root and fix any TypeScript errors in `src/components/contact/cards/ContactPastMeetingsCard.tsx`
- [x] T018 Run `npm run build` from repo root and confirm clean build with no errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2
- **US2 (Phase 4)**: Depends on Phase 3 (MeetingDetailsPopup removal assumes T009 done)
- **US3 (Phase 5)**: Depends on Phase 2 — can run in parallel with US1/US2 (different JSX block)
- **Polish (Phase 6)**: Depends on all story phases complete

### Parallel Opportunities

- T014 and T015 (remove helper functions) can run in parallel — both are function deletions
- US3 (Phase 5) tasks are independent of US1/US2 — can be worked concurrently

---

## Implementation Strategy

### MVP (User Stories 1 + 2 only — Phase 1–4)

1. Phase 1: Verify exports
2. Phase 2: Add imports + adapter
3. Phase 3: Swap card grid for `TimelineList`
4. Phase 4: Remove `MeetingDetailsPopup`
5. **Validate**: Timeline renders, click navigates, no modal

### Full Delivery (all phases)

1. MVP above
2. Phase 5: Confirm "View All Meetings" still works
3. Phase 6: Clean up dead code, type-check, build

---

## Notes

- All changes are in a single file: `src/components/contact/cards/ContactPastMeetingsCard.tsx`
- No API changes, no new routes, no new components created
- `MeetingsModal` and `useContactCardData` hook are untouched
- CRM-prefixed meeting IDs (e.g. `CRM:abc`) silently skip navigation on click
