# Tasks: Integration Settings Slider

**Input**: Design documents from `/specs/1883-integration-settings-slider/`
**Prerequisites**: plan.md (required), spec.md (required)

**Tests**: Not requested — manual verification only.

**Organization**: Tasks are grouped by user story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Verify existing components and dependencies are in place

- [x] T001 Verify existing `Slider` component in `src/components/ui/slider.tsx` is functional and exported correctly. No changes needed.
- [x] T002 Verify `API_BASE_URL` and `authToken` patterns in `src/lib/utils.ts` — confirm the same pattern used in `MyIntegrationDetail.tsx` for other API calls.

**Checkpoint**: Existing infrastructure confirmed

---

## Phase 2: User Story 1 — View Current Setting Value (Priority: P1) 🎯 MVP

**Goal**: Slider loads and displays the current setting value from the GET API.

**Independent Test**: Open an integration detail page, confirm slider shows the fetched value.

### Implementation for User Story 1

- [x] T003 [US1] Add state variables to `src/components/myintegrations/MyIntegrationDetail.tsx`: `settingValue` (number), `settingLoading` (boolean), `settingError` (string | null).
- [x] T004 [US1] Add `fetchSettingValue()` async function in `MyIntegrationDetail.tsx` — calls `GET ${API_BASE_URL}/2E552B02?settingId=03e93a40-cf15-404b-8786-a4720b27c7b5` with `authToken` header, parses the response, and sets `settingValue` state.
- [x] T005 [US1] Call `fetchSettingValue()` in existing `useEffect` on `provider.id` change.
- [x] T006 [US1] Add "Settings" card UI section in the JSX after the Features section — render the `Slider` component with `value={[settingValue]}`, min/max/step props, and a label showing the current value.

**Checkpoint**: Slider displays current value from server

---

## Phase 3: User Story 2 — Update Setting Value via Slider (Priority: P1)

**Goal**: User drags the slider and the new value is saved via POST API.

**Independent Test**: Change the slider, confirm POST is called and toast appears.

### Implementation for User Story 2

- [x] T007 [US2] Add `saveSettingValue(value: number)` async function in `MyIntegrationDetail.tsx` — calls `POST ${API_BASE_URL}/AB490B16?settingId=03e93a40-cf15-404b-8786-a4720b27c7b5&settingValue=${value}` with `authToken` header. Shows success/error toast.
- [x] T008 [US2] Add debounced `onValueCommit` handler on the `Slider` — triggers `saveSettingValue()` when the user finishes dragging (uses `onValueCommit` from Radix slider, not `onValueChange`).
- [x] T009 [US2] Handle save error — revert slider to previous value on failure.

**Checkpoint**: Full read-write flow working

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Final cleanup

- [x] T010 Add loading spinner in the Settings card while `settingLoading` is true.
- [x] T011 Manual end-to-end verification: load detail page → see slider → change value → see toast → reload page → confirm value persisted.

---

## Dependencies & Execution Order

- **Phase 1**: No dependencies — verification only
- **Phase 2 (US1)**: Depends on Phase 1 confirmation
- **Phase 3 (US2)**: Depends on Phase 2 (slider must be rendered first)
- **Phase 4**: Depends on Phase 2 and Phase 3

### Within Each User Story

- State setup before API function
- API function before UI rendering
- Core implementation before error handling

---

## Notes

- Zero new npm dependencies
- Single file modification (`MyIntegrationDetail.tsx`)
- Uses existing Radix `Slider` component
- Uses existing toast hook for notifications
- Follows existing API call pattern (fetch with authToken header)
