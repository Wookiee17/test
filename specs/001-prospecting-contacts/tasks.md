# Tasks: Contacts for the Company — Prospecting Intelligence

**Input**: Design documents from `/specs/001-prospecting-contacts/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓

**Tests**: No test tasks — not requested in spec.
**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Exact file paths included in all descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: No new project structure needed — this feature adds one new file and modifies one existing file.

- [x] T001 Confirm `useCompanyContacts` hook is importable from `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts` and `ContactResponse` interface is importable from `src/components/company/orgChartComponents/OrgChart.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No shared foundational infrastructure needed — the hook, interface, and auth pattern already exist.

**Checkpoint**: Foundation confirmed — user story implementation can begin.

---

## Phase 3: User Story 1 — View Contacts for a Company (Priority: P1) 🎯 MVP

**Goal**: Create `CompanyContactsCard` component that fetches and displays a scrollable list of contacts (name, designation, email, LinkedIn link) for the current company domain.

**Independent Test**: Open a company page with a known domain → navigate to "Prospecting Intelligence" tab → verify the Contacts card renders with at least one contact row showing name, title, email, and LinkedIn link.

### Implementation for User Story 1

- [x] T002 [US1] Create `src/components/company/CompanyContactsCard.tsx` with component skeleton: props interface (`domain: string | null`), import `useCompanyContacts` from `src/components/company/orgChartComponents/hooks/useCompanyContacts.ts`, import `ContactResponse` from `src/components/company/orgChartComponents/OrgChart.tsx`
- [x] T002 [US1] In `src/components/company/CompanyContactsCard.tsx` implement the loading skeleton state: 4 animated `animate-pulse` rows shown while `isLoading` is true
- [x] T002 [US1] In `src/components/company/CompanyContactsCard.tsx` implement the contact list: scrollable `max-h-72 overflow-y-auto` container, one row per contact showing: avatar circle (first letter of name, colored bg), name (bold, truncate), designation (muted, truncate, hidden if empty), email (small muted, truncate), LinkedIn icon link (opens `_blank`, shown only if `contact.linkedin` is non-empty)
- [x] T002 [US1] In `src/components/company/CompanyContactsCard.tsx` add card header: "Contacts" label with a contact count badge (shown when contacts loaded and count > 0)

**Checkpoint**: `CompanyContactsCard` renders a contact list with all required fields. Independently verifiable in isolation.

---

## Phase 4: User Story 2 — Empty and Error States (Priority: P2)

**Goal**: Add empty state, error state with Retry, and graceful no-domain fallback to `CompanyContactsCard`.

**Independent Test**: (a) Open company page with no contacts → verify "No contacts found" message. (b) Simulate API failure → verify error message + Retry button appear. (c) Open company page with no domain → verify card does not crash.

### Implementation for User Story 2

- [x] T002 [US2] In `src/components/company/CompanyContactsCard.tsx` add empty state: when `!isLoading && !error && contacts.length === 0` render a "No contacts found" centered message with muted text
- [x] T002 [US2] In `src/components/company/CompanyContactsCard.tsx` add error state: when `!isLoading && error` render error message text + a "Retry" button that calls `refetch()` on click
- [x] T002 [US2] In `src/components/company/CompanyContactsCard.tsx` add no-domain guard: when `domain` prop is null or empty string, return `null` (do not render the card)

**Checkpoint**: All three states (empty, error, no-domain) verified independently without touching other components.

---

## Phase 5: Integration & Wire-up

**Goal**: Add `CompanyContactsCard` to the "Prospecting Intelligence" tab in `CompanyTabularView.tsx` as a new full-width row between the 3-column grid and `CompanyInsightsTab`.

**Independent Test**: Navigate to any company page → open "Prospecting Intelligence" tab → confirm the Contacts card appears below the 3-column grid and above the Insights section.

### Implementation for Phase 5

- [x] T002 Import `CompanyContactsCard` at the top of `src/components/company/CompanyTabularView.tsx`
- [x] T010 In `src/components/company/CompanyTabularView.tsx` inside the `"prospecting intelligence"` case, insert after the `"prospecting-top-row"` div and before the `"insights-in-prospecting"` div:
  ```tsx
  <div key="company-contacts-card" className="col-span-full w-full">
    <CompanyContactsCard domain={selectedCompanyDomain} />
  </div>
  ```

**Checkpoint**: Full feature end-to-end functional — contact list visible in Prospecting Intelligence tab.

---

## Phase 6: Polish & Validation

- [x] T010 Run `npx tsc --noEmit` from repo root and resolve any TypeScript errors in `src/components/company/CompanyContactsCard.tsx` or `src/components/company/CompanyTabularView.tsx`
- [x] T010 [P] Verify no console errors when viewing the Contacts card on a company page with contacts, with no contacts, and with no domain
- [x] T010 [P] Verify LinkedIn links open in a new tab and email is displayed correctly for all contact rows

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: N/A — no blockers
- **Phase 3 (US1)**: Start after T001 — core component creation
- **Phase 4 (US2)**: Start after T005 — adds states to existing component (same file, sequential)
- **Phase 5 (Integration)**: Start after T008 — wires completed component into page
- **Phase 6 (Polish)**: After T010 — final validation

### User Story Dependencies

- **US1 (P1)**: No dependencies — start immediately after setup
- **US2 (P2)**: Depends on US1 component file existing (same file, extend it)
- **Integration**: Depends on US1 + US2 complete

### Within Each Phase

- T002 → T003 → T004 → T005 (sequential, same file)
- T006 → T007 → T008 (sequential, same file)
- T009 → T010 (sequential, same file)
- T011 → T012, T013 (T012 and T013 can run in parallel)

---

## Parallel Opportunities

```
Phase 3 (US1) is fully sequential (one file).
Phase 6 Polish:
  Task: "Verify no console errors" [T012]
  Task: "Verify LinkedIn links and email" [T013]
  → Both can run in parallel (different manual checks)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete T001 (confirm hook import)
2. Complete T002–T005 (create `CompanyContactsCard` with contact list)
3. Complete T009–T010 (wire into `CompanyTabularView`)
4. **STOP and VALIDATE**: Contacts card visible in Prospecting Intelligence tab with real data
5. Proceed to US2 states only after MVP confirmed working

### Incremental Delivery

1. T001–T005 → Contact list renders ✓
2. T006–T008 → All states handled ✓
3. T009–T010 → Visible in the page ✓
4. T011–T013 → Clean, no errors ✓

---

## Notes

- Total tasks: 13
- Tasks for US1 (P1): T002–T005 (4 tasks)
- Tasks for US2 (P2): T006–T008 (3 tasks)
- Integration: T009–T010 (2 tasks)
- Polish: T011–T013 (3 tasks)
- Setup/Foundational: T001 (1 task)
- Parallel opportunities: T012 + T013
- No new dependencies required — uses existing hook, shadcn/ui, Tailwind, Lucide
