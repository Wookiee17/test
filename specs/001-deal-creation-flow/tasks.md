# Tasks: CRM Deal Creation Flow

**Input**: Design documents from `specs/001-deal-creation-flow/`
**Branch**: `001-deal-creation-flow` | **Jira**: SAL-647
**Prerequisites**: spec.md ✅ | plan.md ✅ | research.md ✅ | data-model.md ✅ | contracts/ ✅

**Organization**: Tasks grouped by user story to enable independent delivery and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel with other [P] tasks (different files, no shared dependencies)
- **[Story]**: Maps to user story in spec.md (US1–US4)
- All paths are relative to repo root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add new API endpoint constants and update DealList to wire the new modal trigger.

- [ ] T001 Add 4 endpoint constants to `src/lib/utils.ts`: `GetDealContactActivities`, `GetCompanyContactActivities`, `AssociateDealActivities`, `DisassociateDealActivities`
- [ ] T002 Import `NewDealModal` in `src/components/deal/DealList.tsx` and replace `CreateEditDealModal mode="create"` render with `NewDealModal`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared raw-to-AssocEvent mapper and type definitions used by both modals.

- [ ] T003 Define `AssocEvent` interface (with `assocSource`, `assocSourceId` fields), `RawActivityItem` interface, `EventType` union type, and `EventDir` union type — used in both `NewDealModal.tsx` and `AssociateActivityModal.tsx`
- [ ] T004 Implement `mapRawToAssocEvent(item, idx)` helper: maps `typeEnum` → `EventType`, `direction` → `EventDir`, derives `assocSource`/`assocSourceId` from `typeEnum` and `providerId`
- [ ] T005 [P] Define `EVENT_TYPE_CONFIG` record mapping each `EventType` to `{ label, Icon, tint, bg }` using Lucide icons
- [ ] T006 [P] Implement shared helpers: `fmtDate`, `fmtTime`, `fmtDateFull`, `spanBetween`, `parseDate`

---

## Phase 3: US1 — New Deal Creation Flow (P1)

**Story goal**: Rep clicks "New Deal" → full-screen two-step modal → saves deal with account, contacts, and activities.

**Independent test**: Click "New Deal" in Deals list, complete both steps with real account/contacts/activities, verify deal appears in list with correct associations.

- [ ] T007 [US1] Create `src/components/deal/NewDealModal.tsx` — scaffold component with `open`, `onClose`, `onSuccess`, `prefilledCompany` props; 98vw×98vh Dialog shell with header + stepper + body + footer
- [ ] T008 [US1] Implement `Stepper` sub-component: two steps with active/inactive state styled in `#444791`
- [ ] T009 [US1] Implement `AccountPicker` sub-component inside `NewDealModal.tsx`: type-to-search input, dropdown list fetching from `SearchCompaniesPaginated` / `GetCompaniesPaginated`, infinite scroll, selected-account card with "Change" button
- [ ] T010 [P] [US1] Implement deal details form fields (name*, amount, stage, owner, close date) in Step 1 body — visible only after account is selected
- [ ] T011 [US1] Implement `ContactsSection` sub-component: two-column layout; left panel fetches contacts via `GetContactsPaginated` / `SearchContacts` with search input and "Add" per row; right panel shows selected contacts with "×" remove; contacts from selected account only
- [ ] T012 [US1] Wire Step 1 footer: "N contacts selected" count + disabled "Continue to activity →" until account + deal name filled + navigate to Step 2 on click
- [ ] T013 [US1] Implement Step 2 body: `useEffect` on `step === 2` fetches `GET {D1E2F3A4}/companies/:companyId/contact-activities?page=1&pageSize=50`; maps response via `mapRawToAssocEvent`; initialises all items as selected; shows loading skeleton / empty state
- [ ] T014 [P] [US1] Implement `AssociationBar` component in `NewDealModal.tsx`: shows selected count, backdate date, relationship span; mini timeline commented out
- [ ] T015 [P] [US1] Implement `EventGlyph`, `CollapseGroup`, `EventRow` sub-components in `NewDealModal.tsx` for grouped activity list with expand/collapse and All/Clear per group
- [ ] T016 [US1] Implement `handleSave`: calls `createDeal()` with form fields + contactIds; on success calls `POST {8A1D2E3F}/deals/:id/activities/associate` (non-fatal); shows toast; navigates to `/d/:dealId`
- [ ] T017 [US1] Wire Step 2 footer: "← Back" button + "Associate with deal" primary button (bg-[#444791]) disabled when 0 activities selected; loading spinner during save

---

## Phase 4: US2 — Two-Column Contact Selection (P2)

**Story goal**: Rep explicitly picks contacts from the selected account using a two-column panel.

**Independent test**: Select an account, add/remove contacts in the two-column panel, save deal, verify only selected contacts appear on the deal.

- [ ] T018 [US2] Refine `ContactsSection` (from T011) to correctly handle the "Linked" flag — contacts already on another active deal show a "Linked" badge
- [ ] T019 [P] [US2] Ensure contact search in left panel filters in real time (debounced input, re-fetches on change)
- [ ] T020 [P] [US2] Verify "Add" button toggles to "Added" (secondary variant with check icon) when contact is in right panel; "×" in right panel removes and restores left panel button state

---

## Phase 5: US3 — Associate Activities to Existing Deal (P2)

**Story goal**: Rep clicks red link icon on Past Activities card → standalone modal → associates activities → toast confirmation.

**Independent test**: Open any deal, click the red Link2 icon on Past Activities card, select/deselect activities, click "Associate", verify success toast and modal close.

- [ ] T021 [US3] Create `src/components/deal/cards/AssociateActivityModal.tsx` — 80vw×80vh Dialog; accepts `open`, `onClose`, `dealId` props
- [ ] T022 [US3] Implement activity fetch in `AssociateActivityModal`: on open fetches `GET {C7D8E9F0}/deals/:dealId/contact-activities?page=1&pageSize=50`; maps via `mapRawToAssocEvent`; all pre-selected; shows loading skeleton / empty state
- [ ] T023 [P] [US3] Re-use `EventGlyph`, `CollapseGroup`, `EventRow`, `AssociationBar` patterns in `AssociateActivityModal.tsx` (same display logic as NewDealModal Step 2)
- [ ] T024 [US3] Implement `handleAssociate`: POST `{8A1D2E3F}/deals/:dealId/activities/associate`; on success toast + close; on failure error toast + keep modal open
- [ ] T025 [US3] Add red `Link2` icon button to `src/components/deal/cards/PastActivitiesCard.tsx` header (`onAssociateActivity` prop); add `showAssociateActivityModal` state + render `AssociateActivityModal` in `src/components/deal/DealView.tsx`

---

## Phase 6: US4 — Grouped Activity View with Collapse/Expand (P3)

**Story goal**: Activities grouped by type, each group collapsible with count badge and All/Clear toggle.

**Independent test**: Open either modal, verify groups render with correct counts, collapse/expand each group, use All/Clear to toggle entire groups, verify count badge updates.

- [ ] T026 [US4] Verify `CollapseGroup` renders all 8 types (email, meeting, transcript, note, slack, linkedin, twitter, calllog) with correct `EVENT_TYPE_CONFIG` label/icon/tint/bg
- [ ] T027 [P] [US4] Verify group count badge shows `selected/total` and updates when individual rows are toggled
- [ ] T028 [P] [US4] Verify "Select all" / "Deselect all" in modal subheader toggles all groups; verify "All" / "Clear" per group toggles only that group

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Button colour consistency, accessibility, edge states, and cleanup.

- [ ] T029 Audit all primary action buttons in both modals — confirm all use `bg-[#444791] hover:bg-[#3a3f82] text-white` (not `bg-primary`)
- [ ] T030 [P] Verify empty state renders in Step 2 / AssociateActivityModal when account has no activities
- [ ] T031 [P] Verify modal dismisses cleanly (Cancel + × icon) at any step with no data persisted
- [ ] T032 [P] Confirm mini timeline block in `AssociationBar` is commented out in both `NewDealModal.tsx` and `AssociateActivityModal.tsx`
- [ ] T033 Run `npx tsc --noEmit` — confirm zero new type errors introduced by this feature

---

## Dependencies

```
T001, T002 (setup) → can start immediately
T003, T004, T005, T006 (foundational) → must complete before T007–T028

US1 (T007–T017) → BLOCKS nothing (independent)
US2 (T018–T020) → depends on T011 (ContactsSection from US1)
US3 (T021–T025) → independent of US1/US2 (separate file)
US4 (T026–T028) → depends on T015/T023 (CollapseGroup implementations)
Polish (T029–T033) → depends on all story phases complete
```

## Parallel Execution Opportunities

| Parallel Group | Tasks | Notes |
|---------------|-------|-------|
| Foundational | T005, T006 | Different exports, no deps on each other |
| US1 Step 1 | T009, T010 | AccountPicker and form fields are independent sub-components |
| US1 Step 2 | T014, T015 | AssociationBar and EventRow/CollapseGroup are independent |
| US2 | T019, T020 | Both refine ContactsSection independently |
| US3 | T022, T023 | Fetch logic and display components are independent |
| US4 | T027, T028 | Count badge and toggle behaviour are independent verifications |
| Polish | T030, T031, T032 | All verify different independent behaviours |

## Implementation Strategy

**MVP** (deliver first): Phase 1 + Phase 2 + Phase 3 (US1) — a rep can create a deal with account, contacts, and activity association in a single flow. This satisfies the Jira story's P1 acceptance criteria.

**Increment 2**: Phase 4 (US2) — refine contact selection with "Linked" flag and search debounce.

**Increment 3**: Phase 5 (US3) — standalone associate modal on existing deal detail view.

**Increment 4**: Phase 6 (US4) + Phase 7 — grouped activity UI polish and cross-cutting cleanup.
