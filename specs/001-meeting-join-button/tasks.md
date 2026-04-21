# Tasks: Homepage Meeting Join Button

**Input**: Design documents from `specs/001-meeting-join-button/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: Not explicitly requested — test tasks omitted. Manual test scenarios documented in quickstart.md.

**Organization**: Tasks grouped by user story to enable independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths included in descriptions

---

## Phase 1: Setup (Verification)

**Purpose**: Verify existing codebase structure matches plan assumptions

- [x] T001 Verify `src/components/askVivi/home/MeetingsPanel.tsx` exists and contains `MeetingCard` component with onClick navigation to `/m/{meeting.id}`
- [x] T002 Verify `src/components/askVivi/home/types.ts` has `AgendaMeeting` interface with `onlinemeetinglink` and `description` fields
- [x] T003 Verify `src/components/meetings/MeetingDetail.tsx` contains `extractMeetingUrl()` (line ~240) and `getMeetingProviderInfo()` (line ~283) functions
- [x] T004 Verify `src/types/index.ts` has `PlaybookModel` and `PlaybookResponseModel` types
- [x] T005 Verify `src/lib/utils.ts` exports `API_BASE_URL` and `API_ENDPOINTS` (including `GET_PLAYBOOKS: "DFF73F59"`)

**Checkpoint**: All 5 source file assumptions confirmed — proceed to Phase 2.

---

## Phase 2: Foundational (Extract Shared Utilities)

**Purpose**: Extract meeting URL utilities into a shared module so both MeetingDetail and MeetingsPanel can use them. BLOCKS all user stories.

**CRITICAL**: No user story work can begin until this phase is complete.

- [x] T006 Create `src/components/askVivi/home/meetingUtils.ts` — copy `extractMeetingUrl()` function (lines 240-274) and `MeetingProviderInfo` interface + `getMeetingProviderInfo()` function (lines 277-304) from `src/components/meetings/MeetingDetail.tsx`. Export both functions and the interface.
- [x] T007 Update `src/components/meetings/MeetingDetail.tsx` — remove the inline `extractMeetingUrl()`, `MeetingProviderInfo` interface, and `getMeetingProviderInfo()` definitions. Add import: `import { extractMeetingUrl, getMeetingProviderInfo } from '@/components/askVivi/home/meetingUtils'`. Verify no behavior change.
- [x] T008 Run `npx tsc --noEmit` to verify type check passes after refactor

**Checkpoint**: Shared utilities extracted. MeetingDetail.tsx still works identically. Proceed to user stories.

---

## Phase 3: User Story 1 — Join Meeting with Link from Homepage (Priority: P1) MVP

**Goal**: When a meeting has an online meeting link, clicking "Join" opens the meeting URL in a new tab, launches the Mac recorder, and calls the backend recording API with a playbook.

**Independent Test**: Load homepage with a meeting that has an `onlinemeetinglink`. Click Join. Verify: meeting URL opens in new tab, Mac recorder launches, backend API called.

### Implementation for User Story 1

- [x] T009 [US1] In `src/components/askVivi/home/MeetingsPanel.tsx`, add imports: `extractMeetingUrl` and `getMeetingProviderInfo` from `./meetingUtils`, `config` from `@/config/env`, `API_BASE_URL` and `API_ENDPOINTS` from `@/lib/utils`, `PlaybookModel` and `PlaybookResponseModel` from `@/types`, `trackEvent` from `@/utils/tracking`, `useToast` from `@/hooks/use-toast`, `Mic` icon from `lucide-react`
- [x] T010 [US1] In `src/components/askVivi/home/MeetingsPanel.tsx`, add playbook fetch logic inside `MeetingsPanel` component: `useState` for `playbooks: PlaybookModel[]` (init `[]`), `useEffect` to fetch `GET ${API_BASE_URL}/${API_ENDPOINTS.GET_PLAYBOOKS}` with `authToken` header, store result in state. Fetch once on mount.
- [x] T011 [US1] In `src/components/askVivi/home/MeetingsPanel.tsx`, pass `playbooks` array as a prop to each `MeetingCard` component. Update `MeetingCard` props to accept `playbooks: PlaybookModel[]`.
- [x] T012 [US1] In `src/components/askVivi/home/MeetingsPanel.tsx` `MeetingCard` component, add a "Join" button inside the card div (right side, after the meeting info). Style: `bg-teams-icon-hover text-white text-xs px-3 py-1 rounded-md hover:opacity-90 flex items-center gap-1 flex-shrink-0`. Include `<Mic className="w-3 h-3" />` icon and text "Join".
- [x] T013 [US1] In `src/components/askVivi/home/MeetingsPanel.tsx` `MeetingCard`, add `handleJoinClick` async function: (1) call `e.stopPropagation()`, (2) extract meeting URL via `extractMeetingUrl(meeting.description || '', meeting.onlinemeetinglink || undefined)`, (3) if URL exists call `window.open(meetingUrl, '_blank')`, (4) build deep link: `saleslifeaiapp://start?email=${localStorage.getItem('email')}&token=${localStorage.getItem('authToken')}&env=${config.app.env === 'production' ? 'P' : config.app.env === 'staging' ? 'S' : 'D'}`, (5) fire deep link via `window.open(deepLinkUrl, '_blank')` and fallback `document.createElement('a').click()`, (6) persist `localStorage.setItem(\`recording_${meeting.id}\`, 'true')` and `localStorage.setItem('callId', meeting.id)`
- [x] T014 [US1] In `src/components/askVivi/home/MeetingsPanel.tsx` `handleJoinClick`, add playbook logic: if `playbooks.length === 1` auto-select `playbooks[0]`; if `playbooks.length > 1` set state `showPickerForMeetingId` to `meeting.id` and return early (defer launch until selection); if `playbooks.length === 0` show toast "No playbooks available" via `useToast()` and proceed with recorder launch only (skip backend API call).
- [x] T015 [US1] In `src/components/askVivi/home/MeetingsPanel.tsx`, add backend API call inside `handleJoinClick` (after playbook resolved): `POST ${API_BASE_URL}/36946D9B?playbookId=${selectedPlaybook.id}&meetingId=${meeting.id}` with `authToken` header. Handle response: if `data.callId` exists and is not all-zeros, store in `localStorage.setItem('callId', data.callId)`. Wrap in try/catch — on failure, re-enable button and reset recording state.
- [x] T016 [US1] In `src/components/askVivi/home/MeetingsPanel.tsx`, add analytics tracking in `handleJoinClick`: call `trackEvent('homepage_meeting_join', { meeting_id: meeting.id, meeting_name: meeting.subject, has_meeting_url: !!meetingUrl, playbook_id: selectedPlaybook?.id, timestamp: new Date().toISOString() })`.

**Checkpoint**: User Story 1 complete — meetings with links open in new tab + recorder launches + API called. Run `npx tsc --noEmit`.

---

## Phase 4: User Story 2 — Join Meeting without Link from Homepage (Priority: P1)

**Goal**: When a meeting has no online meeting link, clicking "Join" still launches the Mac recorder and calls the backend API. No new browser tab opens.

**Independent Test**: Load homepage with a meeting that has no `onlinemeetinglink` and no URL in description. Click Join. Verify: no tab opens, Mac recorder launches, backend API called.

### Implementation for User Story 2

- [x] T017 [US2] In `src/components/askVivi/home/MeetingsPanel.tsx` `handleJoinClick`, verify the existing logic from T013 already handles no-link case: the `if (meetingUrl)` guard around `window.open` means no tab opens when URL is null. The deep link and API call proceed regardless. No additional code needed if T013 was implemented correctly — this task is a verification/review step.

**Checkpoint**: US2 verified — recorder launches even without meeting link. Card shows Join button for all meetings regardless of link presence (FR-001, SC-002).

---

## Phase 5: User Story 3 — Meeting Card Retains Navigation (Priority: P2)

**Goal**: Clicking the meeting card body (not the Join button) still navigates to the meeting detail page. The Join button click does not propagate to the card.

**Independent Test**: Click meeting card body (not Join button). Verify navigation to `/m/{meeting.id}`. Then click Join button. Verify no navigation occurs.

### Implementation for User Story 3

- [x] T018 [US3] In `src/components/askVivi/home/MeetingsPanel.tsx` `MeetingCard`, verify the existing card `onClick={() => navigate(\`/m/${meeting.id}\`)}` on the outer div is preserved. Verify `handleJoinClick` calls `e.stopPropagation()` as first action (from T013). No additional code needed — this is a verification step.

**Checkpoint**: Card navigation preserved. Join button click does not trigger navigation. Run `npx tsc --noEmit`.

---

## Phase 6: Playbook Picker UI (Multiple Playbooks)

**Purpose**: When user has multiple playbooks, show a dropdown picker before launching.

- [x] T019 In `src/components/askVivi/home/MeetingsPanel.tsx` `MeetingCard`, add state: `const [showPicker, setShowPicker] = useState(false)`. When `playbooks.length > 1` and user clicks Join, set `showPicker(true)` instead of immediately launching.
- [x] T020 In `src/components/askVivi/home/MeetingsPanel.tsx` `MeetingCard`, render a small absolute-positioned dropdown below the Join button when `showPicker` is true. Map `playbooks` to clickable items showing `playbook.name`. On item click: call the full launch sequence (open URL, deep link, API call) with the selected playbook, then `setShowPicker(false)`.
- [x] T021 In `src/components/askVivi/home/MeetingsPanel.tsx` `MeetingCard`, add click-outside handler for the picker: when user clicks outside the dropdown, close it via `setShowPicker(false)`. Use a `useRef` on the dropdown and a `useEffect` with `mousedown` event listener.

**Checkpoint**: Playbook picker works for multi-playbook users. Single-playbook users still get instant launch. Run `npx tsc --noEmit`.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Edge cases, button states, and final validation

- [x] T022 In `src/components/askVivi/home/MeetingsPanel.tsx` `MeetingCard`, add `joiningMeetingId` state at `MeetingsPanel` level (shared across cards). When Join is clicked, set to `meeting.id`. Disable the Join button when `joiningMeetingId === meeting.id`. Re-enable on API failure (FR-010).
- [x] T023 In `src/components/askVivi/home/MeetingsPanel.tsx`, verify the Join button layout fits within the 280px card height constraint. Ensure the button doesn't cause text overflow or break the existing `flex items-center justify-between` layout.
- [x] T024 Run `npx tsc --noEmit` — verify zero type errors
- [x] T025 Run `npm run build` — verify production build succeeds
- [ ] T026 Manual smoke test using quickstart.md test scenarios (8 scenarios in total)

**Checkpoint**: All user stories complete, edge cases handled, build passes. Feature ready for review.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — BLOCKS all user stories
- **US1 (Phase 3)**: Depends on Phase 2 completion
- **US2 (Phase 4)**: Depends on Phase 3 (verification of US1 logic)
- **US3 (Phase 5)**: Depends on Phase 3 (verification of US1 button)
- **Playbook Picker (Phase 6)**: Depends on Phase 3 (base button exists)
- **Polish (Phase 7)**: Depends on all previous phases

### User Story Dependencies

- **US1 (P1)**: Core implementation — all other stories build on this
- **US2 (P1)**: Verification only — inherently handled by US1's null-safe URL logic
- **US3 (P2)**: Verification only — inherently handled by `e.stopPropagation()` in US1

### Within User Story 1

1. T009 (imports) → T010 (playbook fetch) → T011 (pass props) → T012 (button UI) → T013 (click handler) → T014 (playbook logic) → T015 (API call) → T016 (analytics)

### Parallel Opportunities

- T001-T005 (Phase 1 verification) can all run in parallel
- T006 and T007 are sequential (create file, then update imports)
- T009-T011 are sequential (imports → fetch → props)
- T012 and T016 could be parallelized if handler is stubbed
- US2 (T017) and US3 (T018) can run in parallel after US1

---

## Parallel Example: Phase 1

```bash
# All verification tasks can run in parallel:
Task: "Verify MeetingsPanel.tsx exists" (T001)
Task: "Verify types.ts has AgendaMeeting" (T002)
Task: "Verify MeetingDetail.tsx has extractMeetingUrl" (T003)
Task: "Verify PlaybookModel types exist" (T004)
Task: "Verify API_ENDPOINTS in utils.ts" (T005)
```

## Parallel Example: After US1 Complete

```bash
# US2 and US3 verification can run in parallel:
Task: "Verify no-link case handled" (T017)
Task: "Verify card navigation preserved" (T018)
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup verification
2. Complete Phase 2: Extract meetingUtils.ts (CRITICAL — blocks all stories)
3. Complete Phase 3: US1 — Join with link (core feature)
4. **STOP and VALIDATE**: Test with a meeting that has a Teams/Zoom link
5. Demo if ready — single playbook auto-select works

### Incremental Delivery

1. Phase 1 + 2 → Shared utilities ready
2. Phase 3 (US1) → Join with link works → Demo (MVP!)
3. Phase 4 (US2) → Verify no-link case → Confidence
4. Phase 5 (US3) → Verify navigation preserved → No regressions
5. Phase 6 → Multi-playbook picker → Full feature
6. Phase 7 → Polish, build, smoke test → Ship

### Time Estimate

- **Single developer**: ~2 hours (sequential)
- **Phase 2 is the key blocker** — once utilities are extracted, US1 implementation is straightforward

---

## Notes

- All new code in `src/components/askVivi/home/` — minimal blast radius
- MeetingDetail.tsx is only modified for import refactor (no behavior change)
- US2 and US3 are verification tasks — the code is already written in US1
- 26 total tasks: 5 setup, 3 foundational, 8 US1, 1 US2, 1 US3, 3 picker, 5 polish
