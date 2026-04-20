# Tasks: Activity Log Tabbed UI

**Input**: Design documents from `/specs/5165-activity-log-tabs/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify existing components and project structure are ready

- [X] T001 Verify existing shadcn/ui components exist and export correctly: confirm `src/components/ui/tabs.tsx` exports Tabs/TabsList/TabsTrigger/TabsContent, `src/components/ui/select.tsx` exports Select/SelectTrigger/SelectContent/SelectItem/SelectValue, and `src/components/ui/dialog.tsx` exports Dialog/DialogContent/DialogHeader/DialogTitle/DialogFooter
- [X] T002 Verify `src/components/common/RichTextEditor.tsx` exports a component with props: value, onChange, placeholder, className, disabled
- [X] T003 Verify `src/api/activityApi.ts` current exports: ACTIVITY_TYPES, ActivityType, LogActivityRequest, LogActivityResponse, activityApi object
- [X] T004 Run `npm run build` to confirm clean baseline before changes

**Checkpoint**: All existing components verified, baseline build passing

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extend API types and create the dialog shell that all tab forms plug into

**Warning**: No user story work can begin until this phase is complete

- [X] T005 Extend `src/api/activityApi.ts`: add `'MEETING'` to ACTIVITY_TYPES array, define and export new types — `CallOutcome` (union: 'BUSY' | 'CONNECTED' | 'LEFT_LIVE_MESSAGE' | 'LEFT_VOICEMAIL' | 'NO_ANSWER' | 'WRONG_NUMBER'), `CallDirection` (union: 'INBOUND' | 'OUTBOUND'), `MeetingOutcome` (union: 'SCHEDULED' | 'COMPLETED' | 'RESCHEDULED' | 'NO_SHOW' | 'CANCELED'), `FollowUpTask` interface ({taskType: string, dueDate: string}). Extend `LogActivityRequest` with optional fields: callOutcome, callDirection, meetingOutcome, meetingStartTime, followUpTask. Export constant arrays CALL_OUTCOMES, CALL_DIRECTIONS, MEETING_OUTCOMES with {value, label} pairs for dropdown rendering
- [X] T006 Rewrite `src/components/contact/cards/LogActivityDialog.tsx` as the tabbed dialog shell: keep the same external props interface (open, onOpenChange, contactId, onSuccess), replace single-form body with shadcn/ui Tabs component containing 5 TabsTrigger elements (Call, Email, Meeting, DM, Message) and 5 TabsContent elements with `forceMount` prop + conditional `hidden` className. Add per-tab form state via useState hooks in the dialog (each tab gets: subject, body, dateTime). Add the submit handler that reads active tab, assembles the correct LogActivityRequest payload based on tab type, calls activityApi.logActivity(), shows success/error toasts, calls onSuccess and closes on success. Keep dialog title as "Log Activity". Add Cancel and Submit buttons in DialogFooter. Initially render placeholder divs in each TabsContent — tab form components will be added in subsequent phases
- [X] T007 Run `npx tsc --noEmit` and `npm run build` to verify Phase 2 compiles cleanly

**Checkpoint**: Foundation ready — dialog opens with 5 tabs, switching works, submit logic wired up, tab form components can be plugged in

---

## Phase 3: User Story 1 — Log a Call (Priority: P1) MVP

**Goal**: Sales reps can log a call with outcome, direction, subject, date/time, and rich text notes

**Independent Test**: Open dialog → Call tab active by default → fill subject + select outcome + select direction + type notes → submit → activity appears in timeline

### Implementation for User Story 1

- [X] T008 [US1] Create `src/components/contact/cards/CallTabForm.tsx`: accepts props {subject, onSubjectChange, callOutcome, onCallOutcomeChange, callDirection, onCallDirectionChange, dateTime, onDateTimeChange, body, onBodyChange, subjectError, isSubmitting}. Render layout: (1) Contacted person label (read-only, auto-filled from contactId context), (2) Subject input (required, text input with red error text if subjectError), (3) Call Outcome — shadcn/ui Select with placeholder "Select call outcome" and 6 options from CALL_OUTCOMES array with searchable Popover+Command pattern per research.md R3, (4) Call Direction — shadcn/ui Select with placeholder "Select call direction" and 2 options from CALL_DIRECTIONS, (5) Activity date — native `<input type="datetime-local">` defaulting to now, (6) RichTextEditor with placeholder "Start typing to log a call..." and disabled={isSubmitting}. Use Tailwind spacing (flex flex-col gap-4) consistent with existing dialog styling
- [X] T009 [US1] Wire CallTabForm into LogActivityDialog.tsx: replace the Call tab placeholder div with `<CallTabForm>` passing the call-specific state props. Update the submit handler for the CALL tab to include callOutcome and callDirection in the LogActivityRequest payload (only if values are selected — they are optional per FR-014). Verify subject validation (required, show error if empty on submit)
- [X] T010 [US1] Verify Call tab end-to-end: open dialog from ContactTimelineFeed PlusCircle button, confirm Call tab is default, fill all fields, submit, verify toast appears and timeline refreshes. Run `npm run build`

**Checkpoint**: User Story 1 complete — Call tab fully functional with outcome/direction dropdowns

---

## Phase 4: User Story 2 — Log an Email (Priority: P1)

**Goal**: Sales reps can log an email with subject, date/time, and rich text notes

**Independent Test**: Open dialog → switch to Email tab → fill subject + type notes → submit → activity appears in timeline

### Implementation for User Story 2

- [X] T011 [P] [US2] Create `src/components/contact/cards/EmailTabForm.tsx`: accepts props {subject, onSubjectChange, dateTime, onDateTimeChange, body, onBodyChange, subjectError, isSubmitting}. Render layout: (1) Contacted person label (read-only), (2) Subject input (required), (3) Activity date — native `<input type="datetime-local">`, (4) RichTextEditor with placeholder "Start typing to log an email...". Use same Tailwind spacing pattern as CallTabForm
- [X] T012 [US2] Wire EmailTabForm into LogActivityDialog.tsx: replace the Email tab placeholder div with `<EmailTabForm>` passing email-specific state props. Submit handler for EMAIL tab sends activityType='EMAIL' with subject, body, occurredAt
- [X] T013 [US2] Verify Email tab works: switch to Email tab, fill fields, submit, confirm timeline updates. Run `npm run build`

**Checkpoint**: User Story 2 complete — Email tab functional

---

## Phase 5: User Story 3 — Log a Meeting (Priority: P1)

**Goal**: Sales reps can log a meeting with outcome, subject, start time, and rich text notes

**Independent Test**: Open dialog → switch to Meeting tab → fill subject + select outcome + type notes → submit → activity appears in timeline

### Implementation for User Story 3

- [X] T014 [P] [US3] Create `src/components/contact/cards/MeetingTabForm.tsx`: accepts props {subject, onSubjectChange, meetingOutcome, onMeetingOutcomeChange, dateTime, onDateTimeChange, body, onBodyChange, subjectError, isSubmitting, followUpEnabled, onFollowUpEnabledChange, followUpTaskType, onFollowUpTaskTypeChange, followUpDueDate, onFollowUpDueDateChange, contactName?, companyName?}. Render layout: (1) Attendees label (read-only), (2) Subject input (required), (3) Meeting Outcome — shadcn/ui Select with placeholder "Select meeting outcome" and 5 options from MEETING_OUTCOMES (optional per FR-015), (4) Meeting start time — native `<input type="datetime-local">`, (5) RichTextEditor with placeholder "Start typing to log a meeting...", (6) Placeholder div for associated records section (to be implemented in US8), (7) Placeholder div for follow-up task section (to be implemented in US5)
- [X] T015 [US3] Wire MeetingTabForm into LogActivityDialog.tsx: replace the Meeting tab placeholder div with `<MeetingTabForm>` passing meeting-specific state props. Add meetingOutcome and meetingStartTime state hooks in dialog. Submit handler for MEETING tab sends activityType='MEETING' with meetingOutcome and meetingStartTime (if selected)
- [X] T016 [US3] Verify Meeting tab works: switch to Meeting tab, fill fields with/without outcome, submit, confirm timeline updates. Run `npm run build`

**Checkpoint**: User Story 3 complete — Meeting tab functional with outcome dropdown

---

## Phase 6: User Story 4 — Tab Navigation and Memory (Priority: P2)

**Goal**: Dialog remembers the last selected tab and restores it when reopened

**Independent Test**: Select Email tab → close dialog → reopen → Email tab is pre-selected. Switch tabs → form data on previous tab preserved

### Implementation for User Story 4

- [X] T017 [US4] Add tab memory to LogActivityDialog.tsx: create a module-level variable `let lastSelectedTab: string = 'CALL'` outside the component function. Initialize `activeTab` state from this variable. Add an `onValueChange` handler on the Tabs component that updates both the state and the module-level variable. Verify: (1) first open defaults to Call tab, (2) switching to Email and closing preserves Email as the next default, (3) form data on inactive tabs preserved because TabsContent uses forceMount
- [X] T018 [US4] Verify tab memory end-to-end: open dialog, switch to Meeting tab, type something in subject, switch to Email tab, verify Meeting subject preserved, close dialog, reopen, verify Meeting tab is pre-selected. Run `npm run build`

**Checkpoint**: User Story 4 complete — Tab memory working across open/close cycles

---

## Phase 7: User Story 5 — Meeting Follow-Up Task (Priority: P2)

**Goal**: While logging a meeting, user can optionally create a follow-up task with task type and due date

**Independent Test**: On Meeting tab → check "Create a follow-up task" → verify To-do + 3 business days defaults → submit → activity + task created

### Implementation for User Story 5

- [ ] T019 [US5] Implement follow-up task section in `src/components/contact/cards/MeetingTabForm.tsx`: replace the follow-up placeholder div with a section containing: (1) Checkbox with label "Create a **To-do** task to follow up", (2) When checked, show: task type dropdown (default "To-do", options from a static list), due date dropdown (default "In 3 business days (Monday)" with options: "Today", "Tomorrow", "In 2 business days", "In 3 business days", "In 1 week", "In 2 weeks"). Use a utility function `calculateBusinessDays(days: number): string` that returns ISO date string skipping weekends. Use shadcn/ui Select for both dropdowns. Style with `border-t pt-4 mt-4` separator above the section
- [ ] T020 [US5] Update submit handler in LogActivityDialog.tsx for MEETING tab: when followUpEnabled is true, include `followUpTask: { taskType: followUpTaskType, dueDate: followUpDueDate }` in the LogActivityRequest payload. When followUpEnabled is false, omit followUpTask from payload
- [ ] T021 [US5] Verify follow-up task: on Meeting tab, check the checkbox, verify defaults shown, submit, verify API payload includes followUpTask. Uncheck and submit again to verify it's omitted. Run `npm run build`

**Checkpoint**: User Story 5 complete — Follow-up task creation works on Meeting tab

---

## Phase 8: User Story 6 + 7 — Log DM and Message (Priority: P2)

**Goal**: Sales reps can log DM and Message activities using a shared form component

**Independent Test**: Switch to DM tab → fill fields → submit → activity saved as DM type. Same for Message tab

### Implementation for User Stories 6 & 7

- [X] T022 [P] [US6] Create `src/components/contact/cards/SimpleTabForm.tsx`: accepts props {subject, onSubjectChange, dateTime, onDateTimeChange, body, onBodyChange, subjectError, isSubmitting, placeholder}. Render layout identical to EmailTabForm but with configurable placeholder prop for the RichTextEditor. This component is reused for both DM and Message tabs
- [X] T023 [US6] Wire SimpleTabForm into LogActivityDialog.tsx for both DM and Message tabs: replace DM tab placeholder with `<SimpleTabForm placeholder="Start typing to log a DM..." ...dmStateProps />`, replace Message tab placeholder with `<SimpleTabForm placeholder="Start typing to log a message..." ...messageStateProps />`. Submit handler for DM sends activityType='DM', for Message sends activityType='MESSAGE'
- [X] T024 [US7] Verify DM and Message tabs: switch to DM tab, fill and submit, verify DM type in payload. Switch to Message tab, fill and submit, verify MESSAGE type. Run `npm run build`

**Checkpoint**: User Stories 6 & 7 complete — DM and Message tabs functional

---

## Phase 9: User Story 8 — Associated Records (Priority: P3)

**Goal**: Meeting tab shows a collapsible section displaying associated records (current contact + company)

**Independent Test**: On Meeting tab → see "Associated with N records" → expand → see contact name and company name

### Implementation for User Story 8

- [ ] T025 [US8] Add contactName and companyName props to LogActivityDialog: update the dialog props interface to accept optional `contactName?: string` and `companyName?: string`. Pass these from ContactTimelineFeed.tsx where the contact data is available
- [ ] T026 [US8] Implement associated records section in `src/components/contact/cards/MeetingTabForm.tsx`: replace the associated records placeholder with a collapsible section using a `<button>` toggle. Display "Associated with N records" (count = 1 for contact + 1 if company exists). When expanded, show a list of associated entities with icons: contact icon + contact name, company icon + company name (if available). Use Lucide React icons (User, Building2). Style with `border-t pt-4 mt-4` separator, collapsible via useState toggle
- [ ] T027 [US8] Verify associated records: open Meeting tab, verify "Associated with N records" shows correct count, expand section, verify contact and company names displayed. Collapse and verify hidden. Run `npm run build`

**Checkpoint**: User Story 8 complete — Associated records visible on Meeting tab

---

## Phase 10: Polish & Cross-Cutting Concerns

**Purpose**: Final verification, cleanup, and edge case handling

- [ ] T028 Verify form reset on successful submission: submit on any tab, confirm all 5 tabs' form state resets (subject, body, dateTime, type-specific fields). Verify form reset on dialog close (Cancel/X button)
- [ ] T029 Verify error handling: simulate API failure (e.g., disconnect network), submit, verify error toast appears, form data preserved, user can retry. Verify subject validation error shows on all tabs when subject is empty
- [ ] T030 Verify keyboard navigation: confirm Tab key moves between form fields, arrow keys switch between tabs in TabsList, Enter submits the form. Verify dialog closes on Escape
- [X] T031 Run `npm run build` for final clean build verification. Fix any TypeScript or build errors
- [ ] T032 Verify all 5 tabs work end-to-end: Call (with outcome + direction), Email, Meeting (with outcome), DM, Message. Each submits correctly, timeline refreshes, toast shows

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — verify baseline
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 Call (Phase 3)**: Depends on Phase 2 — MVP target
- **US2 Email (Phase 4)**: Depends on Phase 2 — can run parallel with US1
- **US3 Meeting (Phase 5)**: Depends on Phase 2 — can run parallel with US1/US2
- **US4 Tab Memory (Phase 6)**: Depends on Phase 2 (dialog shell must exist)
- **US5 Follow-Up Task (Phase 7)**: Depends on US3 (MeetingTabForm must exist)
- **US6+US7 DM/Message (Phase 8)**: Depends on Phase 2 — can run parallel with US1/US2/US3
- **US8 Associated Records (Phase 9)**: Depends on US3 (MeetingTabForm must exist)
- **Polish (Phase 10)**: Depends on all user stories complete

### User Story Dependencies

- **US1 (Call)**: Phase 2 only — no other story dependencies
- **US2 (Email)**: Phase 2 only — no other story dependencies
- **US3 (Meeting)**: Phase 2 only — no other story dependencies
- **US4 (Tab Memory)**: Phase 2 only — enhances dialog, no story dependencies
- **US5 (Follow-Up)**: US3 must be complete (MeetingTabForm exists)
- **US6+US7 (DM/Message)**: Phase 2 only — no other story dependencies
- **US8 (Associated Records)**: US3 must be complete (MeetingTabForm exists)

### Parallel Opportunities

After Phase 2 (Foundational) completes, these can run in parallel:
- **Developer A**: US1 (Call tab) — T008, T009, T010
- **Developer B**: US2 (Email tab) — T011, T012, T013
- **Developer C**: US3 (Meeting tab) — T014, T015, T016
- **Developer D**: US6+US7 (DM/Message) — T022, T023, T024

After US3 completes, these can run in parallel:
- US5 (Follow-Up Task) — T019, T020, T021
- US8 (Associated Records) — T025, T026, T027

---

## Parallel Example: Phase 3-5 (P1 Stories)

```bash
# After Phase 2 completes, launch all P1 stories in parallel:
Task: "Create CallTabForm.tsx" (T008)
Task: "Create EmailTabForm.tsx" (T011)
Task: "Create MeetingTabForm.tsx" (T014)
Task: "Create SimpleTabForm.tsx" (T022)

# Then wire each into the dialog (sequential per story):
Task: "Wire CallTabForm into dialog" (T009)
Task: "Wire EmailTabForm into dialog" (T012)
Task: "Wire MeetingTabForm into dialog" (T015)
Task: "Wire SimpleTabForm for DM+Message into dialog" (T023)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification
2. Complete Phase 2: API types + Dialog shell with tabs
3. Complete Phase 3: Call tab (US1)
4. **STOP and VALIDATE**: Call tab works independently
5. Deploy/demo if ready

### Incremental Delivery

1. Setup + Foundational → Tabbed dialog shell ready
2. Add Call tab (US1) → Test → Deploy (MVP!)
3. Add Email tab (US2) → Test → Deploy
4. Add Meeting tab (US3) → Test → Deploy
5. Add Tab Memory (US4) → Test → Deploy
6. Add Follow-Up Task (US5) → Test → Deploy
7. Add DM/Message tabs (US6+US7) → Test → Deploy
8. Add Associated Records (US8) → Test → Deploy
9. Polish → Final build verification → Ship

### Single Developer Strategy

Execute sequentially: Phase 1 → Phase 2 → Phase 3 (US1) → Phase 4 (US2) → Phase 5 (US3) → Phase 6 (US4) → Phase 7 (US5) → Phase 8 (US6+US7) → Phase 9 (US8) → Phase 10 (Polish)

Estimated: ~32 tasks, all phases sequential

---

## Notes

- [P] tasks = different files, no dependencies — can run in parallel
- [Story] label maps task to specific user story for traceability
- Each user story is independently completable and testable
- Commit after each phase completion
- Stop at any checkpoint to validate independently
- No test tasks generated (not explicitly requested in spec)
