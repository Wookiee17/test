# Tasks: UI Fixes – Release Notes Version, Team Pills Layout, LinkedIn Window

**Input**: Design documents from `/specs/001-ui-fixes/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, quickstart.md ✅

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup

**Purpose**: Verify project structure and locate all target files before making changes.

- [x] T001 Verify branch is `001-ui-fixes` and working tree is clean (`git status`)
- [x] T002 [P] Confirm target file exists: `src/components/releaseNotes/WhatsNewCard.tsx`
- [x] T003 [P] Confirm target file exists: `src/components/contact/ContactListSimple.tsx`
- [x] T004 [P] Confirm target file exists: `src/components/deal/DealList.tsx`
- [x] T005 [P] Confirm target file exists: `src/components/company/CompanyListSimple.tsx`

**Checkpoint**: All 4 target files confirmed — implementation can begin

---

## Phase 2: Foundational (No Blocking Prerequisites)

> All three user stories are independent and touch different files. No shared foundational work is required. Proceed directly to user story phases.

**⚠️ NOTE**: US1, US2, and US3 can all be implemented in parallel by different developers.

---

## Phase 3: User Story 1 – Hide Version Badge in Release Notes Modal (Priority: P1) 🎯 MVP

**Goal**: Remove the version string (e.g. "v1.3.12-production") from the right side of the release notes modal header. Title on the left remains unchanged.

**Independent Test**: Open the "What's new" modal → verify no version text appears on the right side of the header → verify the left-side title is unchanged.

### Implementation for User Story 1

- [x] T006 [US1] Read `src/components/releaseNotes/WhatsNewCard.tsx` and locate the version badge conditional render block: `{note.version && <span className="shrink-0 text-xs text-muted-foreground">{note.version}</span>}`
- [x] T007 [US1] Remove the version badge render block from `src/components/releaseNotes/WhatsNewCard.tsx` (delete the `{note.version && ...}` span entirely)
- [x] T008 [US1] Run `npx tsc --noEmit` and confirm no TypeScript errors introduced

**Checkpoint**: Open the release notes modal — no version badge on the right, title unchanged ✅

---

## Phase 4: User Story 2 – Team Pills Below Subtitle in List Views (Priority: P1)

**Goal**: In Contact, Deal, and Account list items, move the owner/team Badge pill from inline beside the name to a new row below the subtitle text. Order: Name → Subtitle → Pills.

**Independent Test**: Log in as a team manager → open Contacts list → find a contact with an owner pill → verify pill appears below the job title, not beside the name. Repeat for Deals and Accounts. Verify items without pills have no extra whitespace.

### Implementation for User Story 2

- [x] T009 [P] [US2] Read `src/components/contact/ContactListSimple.tsx` and locate the list item name row — find the `flex items-center gap-2` div containing the `<h3>` name and the owner `<Badge>`
- [x] T010 [US2] In `src/components/contact/ContactListSimple.tsx`: remove the owner `<Badge>` from the name row (keep LinkedIn button in the name row); append the badge after the subtitle/job title row wrapped in `<div className="mt-0.5">` with the same conditional (`isTeamManager && contact.ownerName && contact.ownerUserId !== currentUserId`)
- [x] T011 [P] [US2] Read `src/components/deal/DealList.tsx` and locate the list item name row — find where the owner `<Badge>` sits inline with the deal name `<h3>`
- [x] T012 [US2] In `src/components/deal/DealList.tsx`: remove the owner `<Badge>` from the name row; append it after the deal subtitle row wrapped in `<div className="mt-0.5">` with the same conditional
- [x] T013 [P] [US2] Read `src/components/company/CompanyListSimple.tsx` and locate the list item name row — find where the owner `<Badge>` sits inline with the company name `<h3>`
- [x] T014 [US2] In `src/components/company/CompanyListSimple.tsx`: remove the owner `<Badge>` from the name row; append it after the company subtitle row wrapped in `<div className="mt-0.5">` with the same conditional
- [x] T015 [US2] Run `npx tsc --noEmit` and confirm no TypeScript errors introduced across all three files

**Checkpoint**: All three list views show pills below the subtitle with no whitespace regression ✅

---

## Phase 5: User Story 3 – LinkedIn Icon Opens New Window (Priority: P2)

**Goal**: Change the LinkedIn icon click in `ContactListSimple.tsx` to open a new browser window (not tab) using a named window target with explicit dimensions. Show a toast notification if the browser blocks the popup.

**Independent Test**: Click a LinkedIn icon in the Contacts list → verify a new window opens (not a tab) → verify original SalesLife tab remains open. Block popups in browser settings → click LinkedIn → verify a toast notification appears.

### Implementation for User Story 3

- [x] T016 [US3] Read `src/components/contact/ContactListSimple.tsx` and locate the LinkedIn button `onClick` handler — find the existing `window.open(linkedinUrl, '_blank', 'noopener,noreferrer')` call
- [x] T017 [US3] In `src/components/contact/ContactListSimple.tsx`: replace the `window.open` call in the LinkedIn button handler with: `const newWindow = window.open(linkedinUrl, 'linkedin_window', 'noopener,noreferrer,width=1024,height=768'); if (!newWindow) { toast({ title: "Popup blocked", description: "Please allow popups for this site to open LinkedIn profiles." }); }`
- [x] T018 [US3] Verify the `toast` import is present in `src/components/contact/ContactListSimple.tsx` — add it if missing (use the existing shadcn/ui toast pattern already used in the file)
- [x] T019 [US3] Run `npx tsc --noEmit` and confirm no TypeScript errors introduced

**Checkpoint**: LinkedIn icon opens a new window; popup-blocked toast fires when blocked ✅

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T020 [P] Run `npx tsc --noEmit` across the full project and confirm zero new TypeScript errors
- [x] T021 [P] Run `npm run build` and confirm clean production build
- [ ] T022 Manual verification — run through the full quickstart.md checklist in `specs/001-ui-fixes/quickstart.md`
- [ ] T023 Commit all changes: `git add src/components/releaseNotes/WhatsNewCard.tsx src/components/contact/ContactListSimple.tsx src/components/deal/DealList.tsx src/components/company/CompanyListSimple.tsx`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **US1, US2, US3 (Phases 3–5)**: All independent — can start after Setup; no cross-story dependencies
- **Polish (Phase 6)**: Depends on all three user stories being complete

### User Story Dependencies

- **US1** (WhatsNewCard.tsx): No dependencies on US2 or US3
- **US2** (ContactListSimple, DealList, CompanyListSimple): No dependencies on US1 or US3
- **US3** (ContactListSimple LinkedIn): No dependencies on US1 or US2 *(note: US2 and US3 both touch `ContactListSimple.tsx` — coordinate edits if working in parallel)*

### ⚠️ Parallel Coordination Note

US2 (T009–T010) and US3 (T016–T019) both modify `src/components/contact/ContactListSimple.tsx`. If implementing in parallel, coordinate to avoid merge conflicts. Recommended: complete US2's ContactListSimple changes first, then apply US3 on top.

---

## Parallel Execution Example

```bash
# Phase 3 (US1), Phase 4 partial (US2 reads), Phase 5 partial (US3 read) — all parallel:
Task: "T006 Read WhatsNewCard.tsx and locate version badge block"
Task: "T009 Read ContactListSimple.tsx and locate owner Badge in name row"
Task: "T011 Read DealList.tsx and locate owner Badge in name row"
Task: "T013 Read CompanyListSimple.tsx and locate owner Badge in name row"
Task: "T016 Read ContactListSimple.tsx and locate LinkedIn window.open call"

# After reads complete — implement in parallel (different files):
Task: "T007 Remove version badge from WhatsNewCard.tsx"           # US1
Task: "T012 Move Badge below subtitle in DealList.tsx"            # US2
Task: "T014 Move Badge below subtitle in CompanyListSimple.tsx"   # US2
# Note: ContactListSimple (US2 T010 + US3 T017) — do sequentially
```

---

## Implementation Strategy

### MVP First (User Story 1 Only — ~5 min)

1. Complete Phase 1: Setup (T001–T005)
2. Complete Phase 3: US1 (T006–T008)
3. **STOP and VALIDATE**: Open release notes modal, verify no version badge
4. Ship if ready

### Full Delivery (All 3 Stories — ~30 min)

1. Phase 1: Setup (T001–T005)
2. Phase 3 + Phase 4 + Phase 5 in parallel (US1, US2, US3 are independent)
3. Phase 6: Polish (T020–T023)

### Single Developer Sequential

```
T001 → T002-T005 [parallel] → T006 → T007 → T008
→ T009 → T010 → T011 → T012 → T013 → T014 → T015
→ T016 → T017 → T018 → T019
→ T020-T021 [parallel] → T022 → T023
```

---

## Notes

- [P] tasks = different files, no inter-task dependencies within the phase
- US2 and US3 both touch `ContactListSimple.tsx` — serialize those edits
- No new components, no new dependencies, no API changes
- Total: **23 tasks** across 4 phases (5 setup + 3 US1 + 7 US2 + 4 US3 + 4 polish)
