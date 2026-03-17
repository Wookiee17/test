# Tasks: Dynamic Email Prompt

**Input**: Design documents from `/specs/001-dynamic-email-prompt/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/

**Tests**: Not requested — no test tasks included.

**Organization**: Tasks grouped by user story. All changes are within `src/components/contact/cards/DynamicEmailCard.tsx`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Update imports and add type definitions needed by both user stories

- [x] T001 Add `EmailPromptOption` interface (with `id: string` and `name: string` fields) and replace `Textarea` import with `Select, SelectContent, SelectItem, SelectTrigger, SelectValue` from `@/components/ui/select`, and add `API_BASE_URL` import from `@/lib/utils` in `src/components/contact/cards/DynamicEmailCard.tsx`
- [x] T002 Replace the `prompt` string state with `prompts: EmailPromptOption[]`, `selectedPrompt: string | null`, `loadingPrompts: boolean`, and `promptsError: string | null` state variables in `src/components/contact/cards/DynamicEmailCard.tsx`

**Checkpoint**: Component compiles with new state variables and imports. No UI changes yet.

---

## Phase 2: User Story 1 - Select Predefined Email Prompt (Priority: P1) — MVP

**Goal**: Replace the free-form Textarea with a Select dropdown that fetches prompt options from `API_BASE_URL/F3A82C1D` and sends the selected prompt's `name` to the existing generate endpoint.

**Independent Test**: Open a contact card → Dynamic Email card loads → dropdown shows prompt options → select one → click Generate → email subject + body displayed with copy buttons.

### Implementation for User Story 1

- [x] T003 [US1] Add a `useEffect` that fetches prompt options from `${API_BASE_URL}/F3A82C1D` on mount (GET, with `accept: "application/json"` and `authToken` headers). Parse the response defensively checking for `Prompts`, `prompts`, `EmailPrompts`, `emailPrompts` keys (following `EmailPersonalizationCard.tsx` pattern). Set `prompts` state with normalized `{ id, name }[]` array. Set `loadingPrompts` to true/false around the fetch. On error, set `promptsError`. In `src/components/contact/cards/DynamicEmailCard.tsx`
- [x] T004 [US1] Replace the `<Textarea>` element (lines 118-124) with a shadcn/ui `<Select>` dropdown. Use `<SelectTrigger>` with `<SelectValue placeholder="Select email prompt">`, and `<SelectContent>` mapping over `prompts` array rendering `<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>`. Set `selectedPrompt` on `onValueChange`. Disable the Select while `loadingPrompts` is true. In `src/components/contact/cards/DynamicEmailCard.tsx`
- [x] T005 [US1] Update `handleGenerate` to find the selected prompt's `name` from the `prompts` array using `selectedPrompt` (the id), and send that `name` as the `prompt` field in the POST body to `Person_enrichment_GoLang_API_BASE_URL/359E695A`. Update the guard condition from `!prompt.trim()` to `!selectedPrompt`. In `src/components/contact/cards/DynamicEmailCard.tsx`
- [x] T006 [US1] Update the "Generate Email" `<Button>` disabled condition from `!prompt.trim() || isLoading` to `!selectedPrompt || isLoading` in `src/components/contact/cards/DynamicEmailCard.tsx`

**Checkpoint**: User Story 1 fully functional — dropdown loads prompts, user selects one, generates email, sees subject + body with copy buttons.

---

## Phase 3: User Story 2 - Handle Loading and Empty States (Priority: P2)

**Goal**: Show loading indicator while prompts are fetching, error message with retry on failure, and "No prompts available" when the list is empty.

**Independent Test**: Verify loading spinner appears during fetch, error message with retry button appears on API failure, and empty state message appears when no prompts returned.

### Implementation for User Story 2

- [ ] T007 [US2] Add a loading indicator below the `<Select>` that shows `<Loader2 className="w-4 h-4 animate-spin" />` with "Loading prompts..." text when `loadingPrompts` is true (following `EmailPersonalizationCard.tsx` pattern at lines 268-275). In `src/components/contact/cards/DynamicEmailCard.tsx`
- [ ] T008 [US2] Add an error state display for `promptsError` — show a red error banner with the error message and a "Retry" button that re-triggers the prompt fetch (reuse the existing error UI pattern from the generate error block at lines 143-156). In `src/components/contact/cards/DynamicEmailCard.tsx`
- [ ] T009 [US2] Update the `<SelectValue>` placeholder to show "No prompts available" when `prompts` array is empty and `loadingPrompts` is false and `promptsError` is null. Disable the Select in this state. In `src/components/contact/cards/DynamicEmailCard.tsx`

**Checkpoint**: All loading, error, and empty states handled gracefully. User Story 2 complete.

---

## Phase 4: Polish & Cross-Cutting Concerns

**Purpose**: Verify the component compiles, builds, and remove unused code

- [ ] T010 Remove the `Textarea` import from `@/components/ui/textarea` (no longer used) and clean up any unused state variables (`prompt` string state if still present) in `src/components/contact/cards/DynamicEmailCard.tsx`
- [ ] T011 Run type check with `npx tsc --noEmit` and fix any TypeScript errors
- [ ] T012 Run production build with `npm run build` and verify no build errors

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **User Story 1 (Phase 2)**: Depends on Setup (Phase 1) completion
- **User Story 2 (Phase 3)**: Depends on User Story 1 (Phase 2) — extends the dropdown with loading/error/empty states
- **Polish (Phase 4)**: Depends on both user stories being complete

### Within Each Phase

- T001 → T002 (imports before state variables)
- T003 → T004 → T005 → T006 (fetch logic → UI swap → generate update → button update)
- T007, T008, T009 can be done in any order after Phase 2
- T010 → T011 → T012 (cleanup → type check → build)

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (T001-T002)
2. Complete Phase 2: User Story 1 (T003-T006)
3. **STOP and VALIDATE**: Test dropdown loads, select prompt, generate email works
4. Continue to Phase 3: User Story 2 (T007-T009)
5. Complete Phase 4: Polish (T010-T012)

### Single Developer Flow

All tasks are sequential in a single file. Estimated: 10 tasks modifying `DynamicEmailCard.tsx` + 2 validation tasks.

---

## Notes

- All implementation tasks target a single file: `src/components/contact/cards/DynamicEmailCard.tsx`
- Reference pattern: `src/components/contact/cards/EmailPersonalizationCard.tsx` (lines 46-71 for fetch, lines 245-267 for Select)
- API response shape (wrapper with `{ Prompts: [{ id, name }] }`) to be verified against actual network response
- Send prompt `name` (not `id`) as the `prompt` parameter to the generate endpoint
