# Tasks: Editable Meeting Summary

**Branch**: `001-editable-meeting-summary`
**Input**: Design documents from `/specs/001-editable-meeting-summary/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: Not requested — no test tasks generated.

**Organization**: Tasks grouped by user story. Each phase is independently deliverable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: User story this task belongs to

---

## Phase 1: Setup

**Purpose**: Create new file stubs so dependent tasks can reference real paths.

- [x] T001 Create `src/components/meetings/hooks/useMeetingSummaryEdit.ts` with empty export stub: `export function useMeetingSummaryEdit() {}`
- [x] T002 [P] Create `src/components/meetings/cards/SummaryEditForm.tsx` with empty export stub: `export function SummaryEditForm() { return null; }`

---

## Phase 2: Foundational — useMeetingSummaryEdit Hook

**Purpose**: Core edit-state and save logic that ALL user story phases depend on.

**⚠️ CRITICAL**: Phases 3–6 cannot begin until this phase is complete.

- [x] T003 Implement state management in `src/components/meetings/hooks/useMeetingSummaryEdit.ts`: define `UseMeetingSummaryEditProps` interface (`meetingId: string | undefined`, `summaryData: MeetingSummaryData | null`, `onSummaryUpdate: () => void`), declare `isEditing`, `isSaving`, `editData` useState hooks; implement `handleEdit()` that deep-copies `summaryData` into `editData` and sets `isEditing(true)`; implement `handleCancel()` that resets `editData` to null and sets `isEditing(false)`; export `{ isEditing, isSaving, editData, setEditData, handleEdit, handleCancel, handleSave }` — `handleSave` is a placeholder `async function` at this point
- [x] T004 Implement `handleSave()` in `src/components/meetings/hooks/useMeetingSummaryEdit.ts`: set `isSaving(true)`, call `fetch` with `PUT ${MEETINGS_DATA_API_BASE_URL}/api/v1/B2F94A3C?callID=${meetingId}` using `authToken: localStorage.getItem("authToken")` header and `editData` as JSON body; on 2xx response: call `onSummaryUpdate()`, set `isEditing(false)`, set `editData(null)`; on any error: stay in edit mode; always set `isSaving(false)` in finally block; import `MEETINGS_DATA_API_BASE_URL` from `@/lib/utils`
- [x] T005 Implement error differentiation in `handleSave()` in `src/components/meetings/hooks/useMeetingSummaryEdit.ts`: import `useToast` from `@/components/ui/use-toast`; on 2xx show success toast `"Summary saved successfully"`; on 403 show error toast `"You don't have permission to edit this summary"`; on 404 show error toast `"Meeting not found"`; on other errors or network failure show error toast `"Failed to save summary. Please try again."`
- [x] T006 Implement `trackEvent()` calls in `src/components/meetings/hooks/useMeetingSummaryEdit.ts`: import `trackEvent` from `@/utils/tracking`; in `handleEdit()` call `trackEvent({ page: "MeetingSummary", element: "EditButton", pageAction: "editClick", meetingId })` ; in `handleCancel()` call `trackEvent({ page: "MeetingSummary", element: "CancelButton", pageAction: "cancelClick", meetingId })`; on save success call `trackEvent({ page: "MeetingSummary", element: "SaveButton", pageAction: "saveSuccess", meetingId })`; on save failure call `trackEvent({ page: "MeetingSummary", element: "SaveButton", pageAction: "saveError", meetingId })`

**Checkpoint**: Hook is complete. All edit state, API save, error handling, and analytics are implemented. Phases 3–6 can now begin.

---

## Phase 3: User Story 1 — Enter Edit Mode and Save Changes (Priority: P1) 🎯 MVP

**Goal**: Edit button appears on summary tab. Clicking it enables edit mode. Clicking Save sends PUT request and returns to read-only with updated values.

**Independent Test**: Load a meeting with summary data → click Edit → modify any field in the minimal form → click Save → confirm success toast appears and form returns to read-only mode showing updated value.

- [x] T007 [US1] Add `onSummaryUpdate?: () => void` prop to `MeetingMediaCardProps` interface in `src/components/meetings/MeetingMediaCard.tsx`
- [x] T008 [US1] Instantiate `useMeetingSummaryEdit` hook at the top of `MeetingMediaCard` component body in `src/components/meetings/MeetingMediaCard.tsx`: pass `meetingId`, `summaryData`, and `onSummaryUpdate ?? (() => {})` as props; destructure `{ isEditing, isSaving, editData, setEditData, handleEdit, handleCancel, handleSave }` from the hook
- [x] T009 [US1] Add Edit button to the summary tab toolbar in `src/components/meetings/MeetingMediaCard.tsx`: use Lucide `Pencil` icon + shadcn `Button` variant="ghost" size="sm" with label "Edit"; show only when `activeTab === "summary" && summaryData && !summaryLoading && !isEditing`; onClick calls `handleEdit()`
- [x] T010 [US1] Add Save/Cancel button pair to the summary tab toolbar in `src/components/meetings/MeetingMediaCard.tsx`: show only when `isEditing`; Cancel button onClick calls `handleCancel()`, always enabled; Save button onClick calls `handleSave()`, disabled when `isSaving`, shows `<Loader2 className="animate-spin" />` + "Saving…" when `isSaving`, otherwise shows "Save"
- [x] T011 [US1] Wire conditional render in the modal summary tab body in `src/components/meetings/MeetingMediaCard.tsx`: when `isEditing && editData` render `<SummaryEditForm editData={editData} isSaving={isSaving} onChange={(updated) => setEditData(updated)} />`; otherwise render existing `<SummaryTabContent summaryData={summaryData} searchQuery={q} />`
- [x] T012 [US1] Update `src/components/meetings/MeetingDetail.tsx` — pass `onSummaryUpdate={() => { refreshMeetingSection("meeting_summary", null); }}` to the `<MeetingMediaCard>` component at line ~2280

**Checkpoint**: US1 is testable. Edit → (minimal form) → Save flow works end-to-end with real API call, toast feedback, and cache refresh.

---

## Phase 4: User Story 2 — Cancel Editing Without Saving (Priority: P2)

**Goal**: Cancel button always available in edit mode. Clicking it discards all changes and returns to read-only. No API call is made.

**Independent Test**: Enter edit mode → modify a field → click Cancel → confirm original value is shown and no network request was made (check Network tab: no PUT request).

- [x] T013 [US2] Verify `handleCancel()` in `src/components/meetings/hooks/useMeetingSummaryEdit.ts` fully resets state: confirm it sets `isEditing(false)`, sets `editData(null)`, and does NOT call `fetch` or `onSummaryUpdate`; if `handleEdit()` stores a deep copy of `summaryData` as the initial `editData`, confirm the original `summaryData` prop is not mutated
- [x] T014 [US2] Verify Cancel button in `src/components/meetings/MeetingMediaCard.tsx` is never disabled (no `disabled` prop, no `isSaving` condition applied to it) and that clicking it while a save is in flight is not possible by design (Save disables itself; Cancel remains enabled)

**Checkpoint**: US2 testable. Cancel from any edit state restores original data with zero side-effects.

---

## Phase 5: User Story 3 — All Summary Sub-sections Editable (Priority: P3)

**Goal**: Every field in `MeetingSummaryData` has an appropriate edit control. `SummaryEditForm` fully replaces `SummaryTabContent` in edit mode.

**Independent Test**: Enter edit mode → verify each of the 16 sections shows an editable input → modify one field per section type (text, list, row, select, date) → click Save → confirm all modified values appear in the read-only view.

- [x] T015 [US3] Implement `TagListEditor` sub-component inside `src/components/meetings/cards/SummaryEditForm.tsx`: props `{ items: string[], onChange: (items: string[]) => void, placeholder?: string, label?: string }`; renders each item as a row with a text input (editable) and an X remove button; renders an "Add" button at the bottom that appends an empty string to the list; uses Tailwind `input` styles consistent with existing card styles (`bg-muted/50 border border-input rounded-md px-2 py-1 text-sm`)
- [x] T016 [US3] Implement `RowEditor` generic sub-component inside `src/components/meetings/cards/SummaryEditForm.tsx`: props `{ rows: Record<string, unknown>[], columns: Array<{ key: string, label: string, type: "text" | "textarea" | "date" | "select", options?: string[] }>, onChange: (rows: Record<string, unknown>[]) => void }`; renders each row as a set of labeled inputs per column definition; renders Add Row + Remove Row (×) controls; date type: `<input type="date">` with a clear button that sets value to `null`; select type: `<select>` with the provided options
- [x] T017 [P] [US3] Implement Overview section in `src/components/meetings/cards/SummaryEditForm.tsx`: `<textarea>` for `editData.overview` + `<TagListEditor>` for `editData.overview_points`; both call `onChange({ ...editData, overview: ... })` and `onChange({ ...editData, overview_points: ... })` respectively; section header uses `<FileText>` Lucide icon
- [x] T018 [P] [US3] Implement Meeting Purpose section in `src/components/meetings/cards/SummaryEditForm.tsx`: text `<input>` for `meeting_purpose.type` + `<textarea>` for `meeting_purpose.objective`; onChange calls `onChange({ ...editData, meeting_purpose: { ...editData.meeting_purpose, type/objective: newVal } })`; section header uses `<Target>` Lucide icon
- [x] T019 [P] [US3] Implement Key Takeaways, Demo Highlights, Topics Discussed sections in `src/components/meetings/cards/SummaryEditForm.tsx`: three `<TagListEditor>` instances for `key_takeaways`, `meeting_demo_highlights`, `topics_discussed`; use `<CheckCircle2>`, `<Star>`, `<MessageSquare>` Lucide icons respectively
- [x] T020 [P] [US3] Implement Attendee Reactions section in `src/components/meetings/cards/SummaryEditForm.tsx`: two `<TagListEditor>` instances in a 2-column grid for `attendee_initial_reaction.liked_most` (label "Liked Most") and `attendee_initial_reaction.concerns` (label "Concerns"); section header uses `<ThumbsUp>` Lucide icon
- [x] T021 [P] [US3] Implement Pain Points & Outcomes section in `src/components/meetings/cards/SummaryEditForm.tsx`: two `<TagListEditor>` instances in a 2-column grid for `pain_points_and_outcomes.pain_points` (label "Pain Points") and `pain_points_and_outcomes.desired_outcomes` (label "Desired Outcomes"); section header uses `<AlertCircle>` Lucide icon
- [x] T022 [P] [US3] Implement Timeline & Urgency section in `src/components/meetings/cards/SummaryEditForm.tsx`: two text `<input>` fields for `timeline_and_urgency.timeline` (label "Timeline") and `timeline_and_urgency.urgency` (label "Urgency") in a 2-column grid; section header uses `<Clock3>` Lucide icon
- [x] T023 [P] [US3] Implement Sentiment Analysis section in `src/components/meetings/cards/SummaryEditForm.tsx`: `<select>` with options Positive/Negative/Neutral for `sentiment_analysis.sentiment`; text `<input>` for `sentiment_analysis.emotion_level`; `<textarea>` for `sentiment_analysis.details`; section header uses `<ThumbsUp>` Lucide icon
- [x] T024 [P] [US3] Implement Stakeholders section in `src/components/meetings/cards/SummaryEditForm.tsx`: `<RowEditor>` for `stakeholders[]` with columns `[{ key: "name", label: "Name", type: "text" }, { key: "role", label: "Role", type: "text" }]`; section header uses `<Users>` Lucide icon
- [x] T025 [P] [US3] Implement Next Steps section in `src/components/meetings/cards/SummaryEditForm.tsx`: three labeled `<RowEditor>` instances for `next_steps.my_actions` (label "My Actions"), `next_steps.customer_actions` (label "Customer Actions"), `next_steps.unknown_actions` (label "Unknown Actions"); each with columns `[{ key: "description", label: "Description", type: "text" }, { key: "due_date", label: "Due Date", type: "date" }]`; section header uses `<ListChecks>` Lucide icon
- [x] T026 [P] [US3] Implement Action Items section in `src/components/meetings/cards/SummaryEditForm.tsx`: `<RowEditor>` for `action_item[]` with columns `[{ key: "task", label: "Task", type: "text" }, { key: "sentence", label: "Context sentence", type: "textarea" }]`; section header uses `<CheckCircle2>` Lucide icon
- [x] T027 [P] [US3] Implement Feedback and Unanswered Questions sections in `src/components/meetings/cards/SummaryEditForm.tsx`: two `<TagListEditor>` instances for `feedback` and `unanswered_questions`; use `<MessageCircle>` and `<HelpCircle>` Lucide icons respectively
- [x] T028 [P] [US3] Implement Small Talk section in `src/components/meetings/cards/SummaryEditForm.tsx`: `<RowEditor>` for `small_talk[]` with columns `[{ key: "topic", label: "Topic", type: "text" }, { key: "question", label: "Question", type: "text" }, { key: "answer", label: "Answer", type: "text" }, { key: "sentiment", label: "Sentiment", type: "select", options: ["Positive", "Negative", "Neutral"] }]`; section header uses `<MessageSquare>` Lucide icon
- [x] T029 [P] [US3] Implement Competitor Mentions section in `src/components/meetings/cards/SummaryEditForm.tsx`: `<RowEditor>` for `competitor_talks[]` with columns `[{ key: "competitor_id", label: "Competitor ID", type: "text" }, { key: "competitor_name", label: "Name", type: "text" }, { key: "summary", label: "Summary", type: "textarea" }, { key: "talk", label: "Original mention", type: "textarea" }]`; section header uses `<Building2>` Lucide icon
- [x] T030 [US3] Verify `SummaryEditForm` props interface in `src/components/meetings/cards/SummaryEditForm.tsx`: confirm `editData: MeetingSummaryData`, `isSaving: boolean`, `onChange: (updated: MeetingSummaryData) => void` are all correctly typed; confirm all 16 section onChange handlers call `onChange` with a shallow-merged copy of `editData` (never mutate `editData` directly); confirm `isSaving` is passed to `TagListEditor` and `RowEditor` to disable inputs while saving

**Checkpoint**: US3 testable. All 16 summary sections have working edit controls. Any field can be modified, and the change is reflected in the Save payload.

---

## Phase 6: User Story 4 — Meeting Header Remains Read-Only (Priority: P4)

**Goal**: Date, time, attendees, transcript/recording links are never rendered inside `SummaryEditForm` and are unaffected by edit mode.

**Independent Test**: Enter edit mode → inspect DOM → confirm no input for date, time, attendee names, or transcript/recording URLs exists.

- [x] T031 [US4] Audit `src/components/meetings/cards/SummaryEditForm.tsx` — confirm it renders ONLY fields from `MeetingSummaryData` and none of: meeting date/time, attendee names/emails, transcript URL, recording URL; add a JSDoc comment at the top of the file: `// Editable fields: MeetingSummaryData only. Meeting metadata (date, time, attendees, media links) is intentionally excluded.`
- [x] T032 [US4] Audit `src/components/meetings/MeetingDetail.tsx` — confirm the `onSummaryUpdate` callback ONLY calls `refreshMeetingSection("meeting_summary", null)` and does not modify `meetingDetails`, `meetingDeals`, `companies`, or any other section state

**Checkpoint**: US4 testable. Header fields confirmed absent from edit form and unchanged by save.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Visual consistency, edge cases, and code hygiene.

- [x] T033 [P] Hide search bar when in edit mode in `src/components/meetings/MeetingMediaCard.tsx`: the search input and copy button should be hidden when `isEditing` is true (search is irrelevant while editing); show the Save/Cancel buttons in the toolbar area instead
- [x] T034 [P] Style edit inputs in `src/components/meetings/cards/SummaryEditForm.tsx` to match existing card aesthetics: all text inputs and textareas use `bg-background border border-input rounded-md px-2 py-1 text-sm w-full focus:outline-none focus:ring-1 focus:ring-teams-icon-DEFAULT`; section wrappers use the same `mb-4` + `pl-6` spacing as `SummaryTabContent`; match icon + section title row to read-mode headers
- [x] T035 Verify `refreshMeetingSection` in `src/components/meetings/hooks/useMeetingCache.ts` supports being called with `("meeting_summary", null)` after an external save — trace the function to confirm it triggers a refetch of the summary from API endpoint `41CD5091` and updates the `meetingSummaryState.data`; if it does not handle this case, add support for it
- [x] T036 [P] Final hygiene pass on `src/components/meetings/hooks/useMeetingSummaryEdit.ts`: remove any `console.log` statements, confirm `authToken` is always read from `localStorage.getItem("authToken")` (never hardcoded), confirm all imported types are from `@/types/index`, confirm the hook is not called conditionally (React rules of hooks)
- [x] T037 [P] Final hygiene pass on `src/components/meetings/cards/SummaryEditForm.tsx`: remove any `console.log` statements, confirm no `any` type casts where typed alternatives exist, confirm all Lucide icon imports are from the existing icon set already used in `MeetingMediaCard.tsx` and `MeetingSummaryCard.tsx`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 (file stubs exist) — **BLOCKS all user story phases**
- **US1 (Phase 3)**: Depends on Phase 2 completion
- **US2 (Phase 4)**: Depends on Phase 3 (Cancel button added in T010)
- **US3 (Phase 5)**: Depends on Phase 2 (hook complete) and T011 (conditional render wired)
- **US4 (Phase 6)**: Depends on Phase 5 (SummaryEditForm complete)
- **Polish (Phase 7)**: Depends on Phases 3–6 complete

### User Story Dependencies

- **US1 (P1)**: Depends on Foundational. No dependency on other user stories.
- **US2 (P2)**: Depends on US1 (Cancel button is part of same toolbar added in T010). Lightweight — mostly verification.
- **US3 (P3)**: Depends on Foundational (T003–T006) and T011 (conditional render). T015/T016 sub-components must complete before T017–T029 sections.
- **US4 (P4)**: Depends on US3 (SummaryEditForm must be complete to audit).

### Within Phase 5 (US3)

- T015 (`TagListEditor`) must complete before T017–T021, T027 (list sections)
- T016 (`RowEditor`) must complete before T024–T029 (row sections)
- T017–T029 are fully parallelizable with each other once T015/T016 are done
- T030 (wire onChange) runs after all sections complete

---

## Parallel Opportunities

### Phase 1

```
T001 and T002 can run in parallel (different new files)
```

### Phase 2

```
T003, T004, T005, T006 are sequential (each builds on previous)
```

### Phase 5 (after T015 + T016 complete)

```
Run all section tasks in parallel:
T017 - Overview
T018 - Meeting Purpose
T019 - Key Takeaways / Demo Highlights / Topics
T020 - Attendee Reactions
T021 - Pain Points & Outcomes
T022 - Timeline & Urgency
T023 - Sentiment Analysis
T024 - Stakeholders
T025 - Next Steps
T026 - Action Items
T027 - Feedback + Unanswered Questions
T028 - Small Talk
T029 - Competitor Mentions
```

### Phase 7

```
T033, T034, T035, T036, T037 — T033/T034/T036/T037 can run in parallel
T035 may require sequential investigation before changes
```

---

## Implementation Strategy

### MVP First (US1 + US2 only)

1. Complete Phase 1: Setup (T001–T002)
2. Complete Phase 2: Foundational hook (T003–T006) — **CRITICAL**
3. Complete Phase 3: US1 wiring (T007–T012)
4. Complete Phase 4: US2 Cancel (T013–T014)
5. **STOP and VALIDATE**: Test Edit → modify overview → Save → Cancel flows
6. The summary is now editable for the overview + meeting purpose fields (minimal form)

### Full Delivery

1. Add Phase 5 (US3) — all 16 sections fully editable
2. Add Phase 6 (US4) — header exclusion audit
3. Add Phase 7 (Polish) — styling, edge cases, hygiene
4. Final validation across all user stories

---

## Notes

- `[P]` tasks modify different files — no merge conflicts
- `[Story]` labels map to spec.md user stories for traceability
- The `useMeetingSummaryEdit` hook (Phase 2) is the critical path — all UI work depends on it
- T035 is an investigation task — may require a code change in `useMeetingCache.ts`
- No new npm packages are introduced — all controls use native HTML + Tailwind
