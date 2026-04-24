# Tasks: Log Activity Dialog — Remove DM Tab & Notes Fields

**Input**: Design documents from `/specs/001-log-activity-dialog/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: No tests requested — manual verification only.

**Organization**: Tasks are grouped by user story. US1 and US2 can be implemented in parallel (different files/sections).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Verify branch and project are ready for changes

- [x] T001 Verify on branch `001-log-activity-dialog` and working tree is clean
- [x] T002 Run `npx tsc --noEmit` and `npm run build` to confirm clean baseline before changes

**Checkpoint**: Project builds cleanly — ready for implementation

---

## Phase 2: User Story 1 — Remove DM Tab from Activity Dialog (Priority: P1)

**Goal**: Comment out all DM tab code so the dialog shows only 4 tabs: Call, Email, Meeting, Message

**Independent Test**: Open Log Activity dialog → verify exactly 4 tabs → switch between them → submit an activity from any tab

### Implementation for User Story 1

- [x] T003 [US1] In `src/components/contact/cards/LogActivityDialog.tsx`, add DM tab memory fallback: after `let lastSelectedTab` declaration, add guard that resets `'DM'` to `'CALL'` in the component body before `useState` initialization
- [x] T004 [US1] In `src/components/contact/cards/LogActivityDialog.tsx`, change `grid-cols-5` to `grid-cols-4` on the `<TabsList>` element (line 208)
- [x] T005 [US1] In `src/components/contact/cards/LogActivityDialog.tsx`, comment out the DM `<TabsTrigger>` block (lines 221-224) with `{/* TEMPORARILY DISABLED: DM tab ... */}`
- [x] T006 [US1] In `src/components/contact/cards/LogActivityDialog.tsx`, comment out the DM `<TabsContent>` block (lines 243-245) with `{/* TEMPORARILY DISABLED: DM tab ... */}`
- [x] T007 [US1] In `src/components/contact/cards/LogActivityDialog.tsx`, comment out DM state: `const [dmData, setDmData]` (line 80) and `setDmData(initialSimpleData())` in `resetAllForms` (line 87) with `// TEMPORARILY DISABLED: DM tab`
- [x] T008 [US1] In `src/components/contact/cards/LogActivityDialog.tsx`, comment out the `case 'DM':` block in `buildPayload()` (lines 143-151) with `// TEMPORARILY DISABLED: DM tab`
- [x] T009 [US1] In `src/components/contact/cards/LogActivityDialog.tsx`, update `handleSubmit()` validation: change `activeTab === 'DM' || activeTab === 'MESSAGE'` to only check `activeTab === 'MESSAGE'`, and comment out the DM data reference with `// TEMPORARILY DISABLED: DM tab`

**Checkpoint**: Dialog shows 4 tabs, DM is gone, all 4 remaining tabs render and submit correctly

---

## Phase 3: User Story 2 — Remove Notes Fields from All Tabs (Priority: P1)

**Goal**: Comment out all RichTextEditor/Notes fields from all 4 tab forms and remove notes from API payloads

**Independent Test**: Open each tab → verify no rich text editor appears → submit activity → verify no notes/body in payload

### Implementation for User Story 2

- [x] T010 [P] [US2] In `src/components/contact/cards/CallTabForm.tsx`, comment out `import { RichTextEditor }` (line 1) and the Notes `<div>` block (lines 93-101) with `// TEMPORARILY DISABLED: Notes field` and `{/* TEMPORARILY DISABLED: Notes field ... */}`
- [x] T011 [P] [US2] In `src/components/contact/cards/EmailTabForm.tsx`, comment out `import { RichTextEditor }` (line 1) and the Email Body `<div>` block (lines 67-75) with `// TEMPORARILY DISABLED: Notes field` and `{/* TEMPORARILY DISABLED: Notes field ... */}`
- [x] T012 [P] [US2] In `src/components/contact/cards/MeetingTabForm.tsx`, comment out `import { RichTextEditor }` (line 1) and the Notes `<div>` block (lines 76-84) with `// TEMPORARILY DISABLED: Notes field` and `{/* TEMPORARILY DISABLED: Notes field ... */}`
- [x] T013 [P] [US2] In `src/components/contact/cards/SimpleTabForm.tsx`, comment out `import { RichTextEditor }` (line 1) and the Body/Notes `<div>` block (lines 54-63) with `// TEMPORARILY DISABLED: Notes field` and `{/* TEMPORARILY DISABLED: Notes field ... */}`
- [x] T014 [US2] In `src/components/contact/cards/LogActivityDialog.tsx` `buildPayload()`, comment out `callNotes` in CALL case (line 116), `emailBody` in EMAIL case (line 124), `meetingNotes` in MEETING case (line 139), and `body` in MESSAGE case (line 158) with `// TEMPORARILY DISABLED: Notes field`

**Checkpoint**: No rich text editors visible in any tab, payloads contain no notes/body fields

---

## Phase 4: Polish & Verification

**Purpose**: Validate all changes work together, no regressions

- [x] T015 Run `npx tsc --noEmit` to verify no new TypeScript errors introduced
- [x] T016 Run `npm run build` to verify clean production build
- [ ] T017 Manual verification: open Log Activity dialog, verify 4 tabs, no notes fields, submit each activity type successfully

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (US1 — DM Tab)**: Depends on Phase 1 completion
- **Phase 3 (US2 — Notes Fields)**: Depends on Phase 1 completion; **can run in parallel with Phase 2** (different code sections, except T014 which touches the same file as US1 but different lines)
- **Phase 4 (Polish)**: Depends on Phase 2 and Phase 3 completion

### User Story Dependencies

- **US1 (Remove DM Tab)**: Independent — affects only `LogActivityDialog.tsx`
- **US2 (Remove Notes Fields)**: Independent — affects 4 tab form files + payload section of `LogActivityDialog.tsx`
- **US1 and US2 share `LogActivityDialog.tsx`** but touch different sections (DM tab vs payload notes). Execute T003-T009 before T014 to avoid merge conflicts within the file.

### Parallel Opportunities

- T010, T011, T012, T013 can all run in parallel (different files)
- T003-T009 (US1) and T010-T013 (US2 tab forms) can run in parallel
- T014 should run after T008 (both modify `buildPayload()` in same file)

---

## Parallel Example

```bash
# After Phase 1 setup, launch tab form comment-outs in parallel:
Task: "Comment out RichTextEditor in CallTabForm.tsx"     # T010
Task: "Comment out RichTextEditor in EmailTabForm.tsx"     # T011
Task: "Comment out RichTextEditor in MeetingTabForm.tsx"   # T012
Task: "Comment out RichTextEditor in SimpleTabForm.tsx"    # T013

# Meanwhile, sequentially in LogActivityDialog.tsx:
Task: "Add DM tab memory fallback"                         # T003
Task: "Change grid-cols-5 to grid-cols-4"                  # T004
Task: "Comment out DM TabsTrigger"                         # T005
...
```

---

## Implementation Strategy

### MVP (Both Stories Together)

Both user stories are P1 and tightly coupled (same dialog). Implement together as a single increment:

1. Complete Phase 1: Setup (verify clean build)
2. Complete Phase 2: US1 — Remove DM Tab
3. Complete Phase 3: US2 — Remove Notes Fields
4. Complete Phase 4: Polish & Verification
5. **STOP and VALIDATE**: Manual test all 4 tabs
6. Commit and push

### Estimated Effort

- **Total tasks**: 17
- **US1 tasks**: 7 (T003-T009)
- **US2 tasks**: 5 (T010-T014)
- **Setup + Polish**: 5 (T001-T002, T015-T017)
- **Single developer**: ~30 minutes
- **Parallel (2 devs)**: ~20 minutes

---

## Notes

- All code is commented out, never deleted (FR-006)
- Use `// TEMPORARILY DISABLED:` for TypeScript lines, `{/* TEMPORARILY DISABLED: ... */}` for JSX blocks
- API types and interfaces remain unchanged (FR-009)
- Form data interfaces keep their notes fields to avoid TypeScript errors when re-enabling
