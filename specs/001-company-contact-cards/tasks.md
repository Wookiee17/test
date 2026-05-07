# Tasks: Company & Meeting Pages — My Contacts & People You Know Cards

**Input**: Design documents from `/specs/001-company-contact-cards/`
**Branch**: `001-company-contact-cards`
**Prerequisites**: spec.md ✓ | plan.md ✓ | research.md ✓ | data-model.md ✓

**Organization**: Tasks are grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1–US5)

---

## Phase 1: Setup

**Purpose**: Confirm branch and starting state before any modifications.

- [x] T001 Confirm branch `001-company-contact-cards` is active and read `src/components/cards/PeopleYouKnowCard.tsx` to verify current props interface (63 lines, `data: Personnel[]` only)
- [x] T002 Read lines 680–700 and the `getCorporateIntelligenceCards()` function in `src/components/company/CompanyTabularView.tsx` to confirm `companyApiResponsePeopleYouKnow` prop and `companyApiErrors` are accessible in scope

---

## Phase 2: Foundational — Enhance PeopleYouKnowCard

**Purpose**: Enhance the shared card component with loading/error/empty/click/title props. This is the blocking prerequisite for ALL user stories — all three pages depend on the enhanced component.

**⚠️ CRITICAL**: No user story work can begin until Phase 2 is complete.

- [x] T003 In `src/components/cards/PeopleYouKnowCard.tsx`, update the props interface to add `title?: string`, `isLoading?: boolean`, `error?: string | null`, `onPersonClick?: (person: Personnel) => void` — all optional so existing usages are unaffected
- [x] T004 In `src/components/cards/PeopleYouKnowCard.tsx`, replace hardcoded `"People you know"` header text with the `title` prop (default: `"People You Know"`)
- [x] T005 In `src/components/cards/PeopleYouKnowCard.tsx`, remove the `if (!data || data.length === 0) return null` early exit so the card shell always renders (loading/error/empty states need the wrapper)
- [x] T006 In `src/components/cards/PeopleYouKnowCard.tsx`, add loading state: when `isLoading === true`, render 3 `Skeleton` rows inside the card (using shadcn/ui `Skeleton` from `@/components/ui/skeleton`)
- [x] T007 In `src/components/cards/PeopleYouKnowCard.tsx`, add error state: when `error` is non-null and not loading, render `XCircle` icon (Lucide) + error message text in muted style
- [x] T008 In `src/components/cards/PeopleYouKnowCard.tsx`, add empty state: when `data.length === 0` and not loading/error, render `User` icon (Lucide) + "No contacts found" message in muted style
- [x] T009 In `src/components/cards/PeopleYouKnowCard.tsx`, wrap each person row in an `onClick` handler that calls `onPersonClick(person)` when the prop is defined — add `cursor-pointer` class conditionally
- [x] T010 Verify that existing usages of `PeopleYouKnowCard` in `src/components/company/CompanyTabularView.tsx` (Prospecting Intelligence tab, lines ~1826 and ~1488) still compile and render correctly with no new required props

**Checkpoint**: `PeopleYouKnowCard` is now a fully featured reusable card with loading/error/empty/click states. User story implementation can begin.

---

## Phase 3: User Story 1 — My Contacts Card on Company Page (Priority: P1) 🎯 MVP

**Goal**: "My Contacts" card visible on Company page showing the rep's direct contacts at the company, with loading/error/empty/click states.

**Independent Test**: Open any Company page for a company with known contacts. Verify "My Contacts" card appears with contact names, titles, role/persona badges. Click a contact — verify navigation to contact detail page. Switch to a company with no contacts — verify empty state.

- [x] T011 [US1] In `src/components/company/CompanyTabularView.tsx`, locate the `getCorporateIntelligenceCards()` function and add derived data variables: `const allPeopleContacts = companyApiResponsePeopleYouKnow?.data?.contacts ?? []` and `const myContacts = allPeopleContacts.filter(c => c.is_contact)`
- [x] T012 [US1] In `src/components/company/CompanyTabularView.tsx`, add loading and error state variables for the card: `const isPeopleYouKnowLoading = isNewCompanyLoading && !companyApiResponsePeopleYouKnow` and `const peopleYouKnowError = companyApiErrors?.peopleYouKnow ? "Could not load contacts" : null`
- [x] T013 [US1] In `src/components/company/CompanyTabularView.tsx`, add a `handleContactNavigation` function (or confirm existing `onPersonClick`/`handlePersonClick` can be reused) that navigates to the contact detail page using the `Personnel` object — use the same pattern as `CustomKeyPersonnelCard`'s click handler
- [x] T014 [US1] In `src/components/company/CompanyTabularView.tsx`, add a "My Contacts" `PeopleYouKnowCard` instance inside `getCorporateIntelligenceCards()` at the natural position (before or alongside the ELT card, matching plan.md Decision 3):
  ```tsx
  <PeopleYouKnowCard
    key="my-contacts"
    title="My Contacts"
    data={myContacts}
    isLoading={isPeopleYouKnowLoading}
    error={peopleYouKnowError}
    onPersonClick={handleContactNavigation}
  />
  ```
- [x] T015 [US1] Import `PeopleYouKnowCard` at the top of `src/components/company/CompanyTabularView.tsx` if not already imported (check existing imports first)

**Checkpoint**: "My Contacts" card is visible on Company page. US1 is independently functional and testable.

---

## Phase 4: User Story 2 — People You Know Card on Company Page (Priority: P2)

**Goal**: "People You Know" card visible on Company page showing org-network contacts (not yet direct contacts) at the company — distinct data from "My Contacts".

**Independent Test**: Open any Company page. Verify "People You Know" card appears below "My Contacts" showing only contacts where `is_contact === false`. Verify both cards are visible simultaneously with different contact sets.

- [x] T016 [US2] In `src/components/company/CompanyTabularView.tsx`, add derived variable: `const peopleYouKnowContacts = allPeopleContacts.filter(c => !c.is_contact)` (reuses `allPeopleContacts` from T011)
- [x] T017 [US2] In `src/components/company/CompanyTabularView.tsx`, add "People You Know" `PeopleYouKnowCard` instance in `getCorporateIntelligenceCards()` immediately after the My Contacts card:
  ```tsx
  <PeopleYouKnowCard
    key="people-you-know"
    title="People You Know"
    data={peopleYouKnowContacts}
    isLoading={isPeopleYouKnowLoading}
    error={peopleYouKnowError}
    onPersonClick={handleContactNavigation}
  />
  ```
- [x] T018 [US2] Verify both Company page cards update correctly when the selected company changes — confirm `companyApiResponsePeopleYouKnow` prop change triggers re-derive of `allPeopleContacts`, `myContacts`, `peopleYouKnowContacts` (React re-render via prop change — no additional logic needed if derived inline)

**Checkpoint**: Both "My Contacts" and "People You Know" cards are visible on Company page. US1 and US2 are both functional.

---

## Phase 5: User Story 3 — Consistent Layout on Company Page (Priority: P3)

**Goal**: Card ordering and visual style on Company page matches Deal page. No layout changes to other cards.

**Independent Test**: Open the same company on both Deal page and Company page side-by-side. Verify "My Contacts" appears before "People You Know" on both pages. Verify avatar sizes, badge styles, text sizes are identical.

- [x] T019 [P] [US3] In `src/components/company/CompanyTabularView.tsx`, confirm the cards array ordering places "My Contacts" before "People You Know" — adjust position in `getCorporateIntelligenceCards()` if needed
- [x] T020 [P] [US3] Compare the rendered card visuals between `src/components/cards/PeopleYouKnowCard.tsx` (enhanced) and the Deal page inline JSX in `src/components/deal/DealView.tsx` lines 925–1086 — ensure avatar sizing (10×10), badge variants, text sizing (`text-xs`), hover styling (`hover:bg-muted/30`) all match
- [x] T021 [US3] Fix any visual discrepancies found in T020 in `src/components/cards/PeopleYouKnowCard.tsx`

**Checkpoint**: Company page cards are visually consistent with Deal page. No existing cards were reordered.

---

## Phase 6: User Story 4 — My Contacts Card on Meeting Page (Priority: P2)

**Goal**: "My Contacts" card visible on Meeting page showing the rep's direct contacts among meeting attendees.

**Independent Test**: Open a Meeting detail page for a meeting that includes known contacts. Verify "My Contacts" card appears in the card columns area showing those contacts. Click a contact — verify navigation. Open a meeting with no known contacts — verify empty state.

- [x] T022 [US4] Read the meeting detail API response structure in `src/components/meetings/MeetingDetail.tsx` to identify the company domain field (search for `companyDomain`, `domain`, or company-related fields in the meeting data)
- [x] T023 [US4] In `src/components/meetings/MeetingDetail.tsx`, add state variables near other meeting state declarations:
  ```typescript
  const [meetingPeopleData, setMeetingPeopleData] = useState<Personnel[] | null>(null);
  const [isMeetingPeopleLoading, setIsMeetingPeopleLoading] = useState(false);
  const [meetingPeopleError, setMeetingPeopleError] = useState<string | null>(null);
  ```
- [x] T024 [US4] In `src/components/meetings/MeetingDetail.tsx`, add a `useEffect` that fires when the meeting's company domain is available — fetches endpoint 43EDAF7F (`GoLang_API_BASE_URL/43EDAF7F?domain={domain}&x-client=saleslife`) with `authToken` header, same pattern as Company/Deal pages; sets `meetingPeopleData`, `isMeetingPeopleLoading`, `meetingPeopleError` accordingly
- [x] T025 [US4] In `src/components/meetings/MeetingDetail.tsx`, add derived variable: `const meetingMyContacts = (meetingPeopleData ?? []).filter(c => c.is_contact)`
- [x] T026 [US4] In `src/components/meetings/MeetingDetail.tsx`, add `handleMeetingPersonClick` function that navigates to the contact detail page using `useNavigate` (already imported) — pattern: `navigate(\`/c/${person.id}\`)` or equivalent to existing contact navigation
- [x] T027 [US4] In `src/components/meetings/MeetingDetail.tsx`, find the CSS columns layout section (`column-width:320px` div, ~line 2112) and add the "My Contacts" card:
  ```tsx
  <PeopleYouKnowCard
    title="My Contacts"
    data={meetingMyContacts}
    isLoading={isMeetingPeopleLoading}
    error={meetingPeopleError}
    onPersonClick={handleMeetingPersonClick}
  />
  ```
- [x] T028 [US4] Import `PeopleYouKnowCard` and `Personnel` at the top of `src/components/meetings/MeetingDetail.tsx` if not already present

**Checkpoint**: "My Contacts" card is visible on Meeting page. US4 is independently functional and testable.

---

## Phase 7: User Story 5 — People You Know Card on Meeting Page (Priority: P3)

**Goal**: "People You Know" card visible on Meeting page showing org-network contacts among meeting attendees (not yet direct contacts).

**Independent Test**: Open a Meeting detail page. Verify "People You Know" card appears after "My Contacts" showing contacts where `is_contact === false`. Verify both meeting page cards are visible simultaneously.

- [x] T029 [US5] In `src/components/meetings/MeetingDetail.tsx`, add derived variable: `const meetingPeopleYouKnow = (meetingPeopleData ?? []).filter(c => !c.is_contact)`
- [x] T030 [US5] In `src/components/meetings/MeetingDetail.tsx`, add "People You Know" card immediately after the My Contacts card in the CSS columns layout section:
  ```tsx
  <PeopleYouKnowCard
    title="People You Know"
    data={meetingPeopleYouKnow}
    isLoading={isMeetingPeopleLoading}
    error={meetingPeopleError}
    onPersonClick={handleMeetingPersonClick}
  />
  ```
- [x] T031 [US5] Verify "My Contacts" appears before "People You Know" in the Meeting page columns layout — adjust insertion order in T027/T030 if needed

**Checkpoint**: Both "My Contacts" and "People You Know" cards are visible on Meeting page. All 5 user stories are functionally complete.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Regression checks, type safety, and build validation.

- [x] T032 [P] Verify no regression in existing Prospecting Intelligence tab in `src/components/company/CompanyTabularView.tsx` — the existing `PeopleYouKnowCard` usages at lines ~1826 and ~1488 should still render correctly with no new required props
- [x] T033 [P] Run `npx tsc --noEmit` from project root and fix any TypeScript errors introduced by the enhanced `PeopleYouKnowCard` props or new state variables in `MeetingDetail.tsx`
- [x] T034 Run `npm run build` from project root and fix any build errors
- [x] T035 [P] QA visual comparison — open Deal page, Company page, and Meeting page side-by-side; verify "My Contacts" and "People You Know" cards are visually identical across all three pages (avatar size, badge colors, text size, hover state, loading skeleton, empty state, error state)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US1 (Phase 3)**: Depends on Phase 2 — can start as soon as PeopleYouKnowCard is enhanced
- **US2 (Phase 4)**: Depends on US1 (reuses T011 derived variable `allPeopleContacts`)
- **US3 (Phase 5)**: Depends on US1 + US2 (validates ordering of both cards)
- **US4 (Phase 6)**: Depends on Phase 2 only — can proceed in parallel with US1/US2/US3
- **US5 (Phase 7)**: Depends on US4 (reuses meeting state + fetch from T022–T024)
- **Polish (Phase 8)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (P1)**: Starts after Phase 2 — no story dependencies
- **US2 (P2)**: Starts after US1 (shares derived `allPeopleContacts`)
- **US3 (P3)**: Starts after US2 — validates Company page as a whole
- **US4 (P2)**: Starts after Phase 2 — independent of US1/US2/US3 (different file)
- **US5 (P3)**: Starts after US4

### Parallel Opportunities

- US1–US3 (Company page) and US4–US5 (Meeting page) can be worked in parallel by two developers once Phase 2 is complete
- T019, T020 within US3 are parallelizable
- T032, T033, T035 in Polish phase are parallelizable

---

## Parallel Example: After Phase 2

```text
# Developer A stream (Company page):
Phase 3: T011 → T012 → T013 → T014 → T015
Phase 4: T016 → T017 → T018
Phase 5: T019 [P] + T020 [P] → T021

# Developer B stream (Meeting page — independent track):
Phase 6: T022 → T023 → T024 → T025 → T026 → T027 → T028
Phase 7: T029 → T030 → T031

# Then together:
Phase 8: T032 [P] + T033 [P] + T035 [P] → T034
```

---

## Implementation Strategy

### MVP First (US1 Only — Company Page My Contacts)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Enhance PeopleYouKnowCard (T003–T010)
3. Complete Phase 3: US1 (T011–T015)
4. **STOP and VALIDATE**: "My Contacts" card works on Company page
5. Continue to US2, US3, then Meeting page

### Incremental Delivery

1. Phase 1 + Phase 2 → Enhanced card component ready
2. Phase 3 (US1) → My Contacts on Company page ✓ (MVP)
3. Phase 4 (US2) → People You Know on Company page ✓
4. Phase 5 (US3) → Company page fully consistent with Deal page ✓
5. Phase 6 (US4) → My Contacts on Meeting page ✓
6. Phase 7 (US5) → Both cards on Meeting page ✓
7. Phase 8 → Polish and QA ✓

---

## Task Count Summary

| Phase | User Story | Tasks | Parallelizable |
|-------|-----------|-------|----------------|
| Phase 1: Setup | — | 2 | 0 |
| Phase 2: Foundational | — | 8 | 0 |
| Phase 3 | US1 (P1) | 5 | 0 |
| Phase 4 | US2 (P2) | 3 | 0 |
| Phase 5 | US3 (P3) | 3 | 2 |
| Phase 6 | US4 (P2) | 7 | 0 |
| Phase 7 | US5 (P3) | 3 | 0 |
| Phase 8: Polish | — | 4 | 3 |
| **Total** | | **35** | **5** |

**MVP scope**: Phase 1 + Phase 2 + Phase 3 = **15 tasks** for US1 (My Contacts on Company page)
