# Tasks: Org Chart Contact List

**Input**: Design documents from `/specs/001-org-chart-contact-list/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/ ✓, quickstart.md ✓

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no incomplete-task dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Ensure shared types and hook barrel exports are ready before any story work begins.

- [x] T001 Confirm `ContactResponse` interface is exported from `src/components/company/orgChartComponents/OrgChart.tsx` (already defined — add `export` keyword if missing)
- [x] T002 Add `useCompanyContacts` to barrel export in `src/components/company/orgChartComponents/hooks/index.ts`

---

## Phase 2: Foundational (Blocking Prerequisite)

**Purpose**: The fetch hook is required by all three user stories. Must complete before any story work.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T003 Create `useCompanyContacts(domain: string)` hook in `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts`
  - Returns `{ contacts: ContactResponse[], isLoading: boolean, error: string | null, refetch: () => void }`
  - Calls `GET ${API_BASE_URL}/B2E74F1A?domain=${encodeURIComponent(cleanedDomain)}` with `authToken` header
  - `cleanedDomain`: strip `http://`, `https://`, `www.`, trailing slashes (mirror `cleanDomain` logic from `useOrgChart.ts`)
  - Skip fetch (return empty array) when `domain` is empty/falsy
  - On 404: treat as empty array, no error
  - On 401 / 5xx: set `error` string, leave `contacts` empty
  - Import `API_BASE_URL` from `@/lib/utils`
  - Import `ContactResponse` from `../OrgChart`

**Checkpoint**: Hook is complete — all user stories can now proceed.

---

## Phase 3: User Story 1 — View Contact List in Org Chart (Priority: P1) 🎯 MVP

**Goal**: Render the contact list panel component with full fetch, loading, error, empty, and data states, plus a collapse/expand toggle.

**Independent Test**: Import `<ContactListPanel domain="acme.com" existingPersonEmails={new Set()} existingPersonExternalIds={new Set()} />` into any page — it should fetch and render contacts, show skeleton while loading, empty state when empty, error state on failure.

### Implementation for User Story 1

- [x] T004 [P] [US1] Create `ContactListPanel.tsx` skeleton with props interface in `src/components/company/orgChartComponents/ContactListPanel.tsx`
  - Props: `{ domain: string; existingPersonEmails: Set<string>; existingPersonExternalIds: Set<string>; onContactClick?: (contact: ContactResponse) => void; className?: string }`
  - Import `useCompanyContacts` hook
  - Use `cn()` from `@/lib/utils` for class composition

- [x] T005 [US1] Implement loading skeleton state in `src/components/company/orgChartComponents/ContactListPanel.tsx`
  - Show 3 skeleton rows (pulse animation via Tailwind `animate-pulse`) when `isLoading === true`
  - Skeleton row: grey bars mimicking name + email layout

- [x] T006 [US1] Implement empty state and error state in `src/components/company/orgChartComponents/ContactListPanel.tsx`
  - Empty: "No contacts found" message with a muted icon
  - Error: error message text + "Retry" button that calls `refetch()`

- [x] T007 [US1] Implement contact row list in `src/components/company/orgChartComponents/ContactListPanel.tsx`
  - Render each `ContactResponse` as a row: bold `name` + muted `email` as subtext
  - Contacts whose `email` is in `existingPersonEmails` (case-insensitive) OR `contactId` in `existingPersonExternalIds`: dim with `opacity-50` and show a small "In chart" badge
  - List container: `max-h-48 overflow-y-auto` for independent scrolling
  - Each row: `cursor-grab` styling

- [x] T008 [US1] Implement collapse/expand toggle in `src/components/company/orgChartComponents/ContactListPanel.tsx`
  - Local `isCollapsed` state (default: `false` = expanded)
  - Header: "Contacts ({count})" label + chevron toggle button
  - Collapsed: render header only
  - Expanded: render header + scrollable contact list
  - Panel container: `bg-card border border-border rounded-lg shadow-sm w-60`

**Checkpoint**: `ContactListPanel` fully functional and testable in isolation.

---

## Phase 4: User Story 3 — Panel Positioned in Org Chart (Priority: P3)

**Goal**: Integrate `ContactListPanel` into `VisualOrgChart` as an absolute overlay anchored bottom-left, directly above the existing keyboard shortcuts hint card.

**Independent Test**: Open any company → Org Chart tab. The contact list panel appears bottom-left above the "Drag to pan around…" card and scrolls independently.

**Note**: US3 depends on US1 (ContactListPanel must exist). Can start immediately after US1 Phase 3 completes.

### Implementation for User Story 3

- [x] T009 [US3] Add `domain` prop to `VisualOrgChartProps` interface in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
  - Add: `domain: string;` to the interface

- [x] T010 [US3] Pass `domain` from `OrgChart.tsx` down to `<VisualOrgChart>` in `src/components/company/orgChartComponents/OrgChart.tsx`
  - Find the `<VisualOrgChart ... />` JSX call and add `domain={domain}`

- [x] T011 [US3] Compute `existingPersonEmails` and `existingPersonExternalIds` sets from `data` in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
  - Derive via `useMemo`: `new Set(data.map(p => p.email?.toLowerCase()).filter(Boolean))`
  - Derive via `useMemo`: `new Set(data.map(p => p.externalId).filter(Boolean))`

- [x] T012 [US3] Render `ContactListPanel` as absolute overlay above hint card in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
  - Position: `absolute bottom-[calc(hint-height+0.75rem)] left-4 z-30`
  - The hint card is at `absolute bottom-4 left-4 z-30` (line ~1575) — place panel directly above it using `bottom-[calc(8rem+0.75rem)]` or measure hint card height dynamically with a `ref`
  - Pass `domain`, `existingPersonEmails`, `existingPersonExternalIds` props

**Checkpoint**: Contact list panel visible on Org Chart tab, positioned above hint card, scrollable.

---

## Phase 5: User Story 2 — Drag Contact onto Org Chart (Priority: P2)

**Goal**: Make contact rows draggable; handle drop on org chart nodes with inline confirmation card; connect confirm to `addPerson()`; block duplicates.

**Independent Test**: Drag a contact row from the panel, drop it onto an existing org chart node. Inline confirm card appears. Click Confirm — contact added as new node. Drop same contact again — toast "Already in org chart" appears.

**Note**: US2 depends on US1 (draggable rows in ContactListPanel) and US3 (drop zone on VisualOrgChart canvas). Start after both Phase 3 and Phase 4 are complete.

### Implementation for User Story 2

- [x] T013 [US2] Add `draggable` and `onDragStart` to contact rows in `src/components/company/orgChartComponents/ContactListPanel.tsx`
  - `draggable="true"` on each contact row `<div>`
  - `onDragStart`: `e.dataTransfer.setData('application/json', JSON.stringify(contact)); e.dataTransfer.effectAllowed = 'copy';`
  - `onDragEnd`: reset any local drag state
  - Add `cursor-grab active:cursor-grabbing` to row class

- [x] T014 [US2] Create `DropConfirmCard.tsx` in `src/components/company/orgChartComponents/DropConfirmCard.tsx`
  - Props: `{ contact: ContactResponse; targetNode: OrgChartPosition; position: { x: number; y: number }; onConfirm: () => void; onCancel: () => void; isAdding: boolean }`
  - Render as `fixed` position card at `{ left: position.x, top: position.y }` with `z-50`
  - Content: "Add [contact.name] under [targetNode.fullName]?" + Confirm button + Cancel button
  - Confirm button: disabled + spinner when `isAdding === true`
  - Use shadcn/ui `Button` and `Card` primitives
  - Import `ContactResponse` from `./OrgChart`, `OrgChartPosition` from `./types`

- [x] T015 [US2] Add `DropConfirmState` and `isAddingFromDrop` state to `VisualOrgChart.tsx` in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
  - State: `dropConfirm: { isVisible: boolean; contact: ContactResponse | null; targetNode: OrgChartPosition | null; dropX: number; dropY: number }`
  - State: `isAddingFromDrop: boolean` (shows spinner in DropConfirmCard)

- [x] T016 [US2] Add `onDragOver` and `onDrop` handlers to the canvas container div in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
  - `onDragOver={(e) => e.preventDefault()}` — required for drop to fire
  - `onDrop` handler:
    1. Parse contact from `e.dataTransfer.getData('application/json')`
    2. Find `targetNode`: iterate `nodePositions` map to find node whose bounding box contains `(e.clientX, e.clientY)`
    3. If no valid `targetNode` → return (drop outside nodes)
    4. Duplicate check: if `contact.email?.toLowerCase()` is in `existingPersonEmails` → call `toast({ title: 'Already in org chart', variant: 'destructive' })` → return
    5. Set `dropConfirm({ isVisible: true, contact, targetNode, dropX: e.clientX, dropY: e.clientY })`

- [x] T017 [US2] Wire confirm handler in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
  - On confirm: set `isAddingFromDrop = true`
  - Call `addPerson({ fullName: contact.name, title: '', email: contact.email, linkedInUrl: contact.linkedin, managerId: targetNode.id }, domain)`
  - On success: clear `dropConfirm`, set `isAddingFromDrop = false`
  - On error: set `isAddingFromDrop = false`, leave confirm card (error toast already fired in `addPerson`)
  - `addPerson` comes from `useOrgChart` hook — it must be passed as a prop or accessed via context (check how OrgChart.tsx passes it to VisualOrgChart and add if missing)

- [x] T018 [US2] Render `DropConfirmCard` conditionally in `src/components/company/orgChartComponents/VisualOrgChart.tsx`
  - Render inside the canvas wrapper when `dropConfirm.isVisible === true`
  - Pass all required props; `onCancel` clears `dropConfirm`

**Checkpoint**: Full drag-and-drop flow functional end-to-end.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, narrow-screen handling, and visual refinements.

- [x] T019 [P] Handle empty/null `domain` edge case in `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts`
  - Already guarded in T003 — verify and add a test comment confirming no API call fires when domain is `''`

- [x] T020 [P] Deduplicate contacts by `email` (then `contactId`) in `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts`
  - After successful API response, filter to unique contacts: prefer `contactId` key, fallback to `email` (case-insensitive)

- [x] T021 [P] Auto-collapse panel on narrow screens in `src/components/company/orgChartComponents/ContactListPanel.tsx`
  - On mount, if `window.innerWidth < 1024`, set `isCollapsed = true`
  - Add `useEffect` with `resize` listener to re-collapse if window shrinks below threshold

- [x] T022 Handle `addPerson` prop threading — confirm `addPerson` is available inside `VisualOrgChart.tsx` in `src/components/company/orgChartComponents/VisualOrgChart.tsx` and `OrgChart.tsx`
  - If `addPerson` is not already passed as a prop to `VisualOrgChart`, add it to `VisualOrgChartProps` and pass it from `OrgChart.tsx` where `useOrgChart()` is called

- [x] T023 [P] Verify `ContactListPanel` and `DropConfirmCard` are exported from `src/components/company/orgChartComponents/` (add to any existing barrel index if present)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US1 Phase (Phase 3)**: Depends on Phase 2
- **US3 Phase (Phase 4)**: Depends on Phase 3 (needs `ContactListPanel` to exist)
- **US2 Phase (Phase 5)**: Depends on Phase 3 (draggable rows) + Phase 4 (drop zone)
- **Polish (Phase 6)**: Depends on all story phases complete

### User Story Dependencies

- **US1 (P1)**: Unblocked after Phase 2 — no story dependencies
- **US3 (P3)**: Depends on US1 (ContactListPanel) — integrate into VisualOrgChart
- **US2 (P2)**: Depends on US1 (drag rows) + US3 (drop target canvas) — builds on both

### Within Each Phase

- Models/hooks before components
- Components before integration into parent views
- Integration tasks before wiring (confirm handlers, prop threading)

### Parallel Opportunities

- T004 (panel skeleton) can start in parallel with T003 (hook) once Phase 1 is done
- T005, T006, T007, T008 can be done sequentially within US1 (same file)
- T009, T010, T011 in US3 are independent of each other [P]
- T013 (drag) and T014 (DropConfirmCard) in US2 are independent of each other [P]
- T015 → T016 → T017 → T018 in US2 must be sequential (same file, dependent state)
- T019, T020, T021, T023 in Polish are independent [P]

---

## Parallel Example: US2

```text
# Can run in parallel:
Task T013: Add draggable to contact rows in ContactListPanel.tsx
Task T014: Create DropConfirmCard.tsx component

# Must run sequentially after both above:
Task T015 → T016 → T017 → T018: VisualOrgChart state + handlers + confirm wiring
```

---

## Implementation Strategy

### MVP (User Story 1 + 3 only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational (T003)
3. Complete Phase 3: US1 Contact List Panel (T004–T008)
4. Complete Phase 4: US3 Integration into VisualOrgChart (T009–T012)
5. **STOP and VALIDATE**: Open Org Chart tab — panel visible, contacts load, collapse works
6. Demo / ship as v1

### Full Feature

7. Complete Phase 5: US2 Drag and Drop (T013–T018)
8. Complete Phase 6: Polish (T019–T023)
9. Final validation: full DnD flow end-to-end

---

## Notes

- No tests included (not requested in spec)
- `addPerson()` already exists in `useOrgChart.ts` — T017 wires it, T022 ensures it's accessible in VisualOrgChart
- `ContactResponse` interface already exists in `OrgChart.tsx` — T001 just confirms it's exported
- `API_BASE_URL` = `config.apis.main` (`VITE_API_BASE_URL`) — resolves to `https://saleslifedevelop.azurewebsites.net` per env
- Total tasks: **23**
