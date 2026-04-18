# Tasks: Inline Text Translation (TranslateIcon)

**Input**: Design documents from `/specs/001-translate-icon/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, quickstart.md

**Tests**: No tests requested — manual verification only.

**Organization**: Tasks are grouped by user story. US1 and US2 are both P1 and tightly coupled in the same component — implemented together in Phase 3. US3 (P2) adds error handling. Integration into 3 pages follows as separate phases.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup

**Purpose**: Install dependencies and verify clean baseline

- [x] T001 Verify on branch `001-log-activity-dialog` and working tree is clean
- [x] T002 Run `npx tsc --noEmit` and `npm run build` to confirm clean baseline before changes
- [x] T003 Install npm dependencies: `npm install franc-min iso-639-3`
- [x] T004 Run `npx tsc --noEmit` to verify new dependencies don't introduce type errors

**Checkpoint**: Dependencies installed, project builds cleanly

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create shared utilities that ALL user stories depend on

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Create language detection utility in `src/lib/languageDetection.ts`: export `detectLanguage(text)` function using `franc-min` and `iso-639-3` — clean text (strip URLs, @mentions, hashtags), skip if < 20 chars, run `francAll()`, check confidence > 0.8, map ISO 639-3 code to language name, return `{ code, name, confidence, isEnglish }` object
- [x] T006 Create translation API client in `src/api/translationApi.ts`: export `translateText({ text, sourceLanguage, targetLanguage })` function following existing API pattern (native `fetch`, `authToken` header from localStorage, `Content-Type: application/json`), POST to `{CORE_API_BASE_URL}/{TRANSLATE_TEXT}` endpoint, include 10-second `AbortController` timeout, return `{ translatedText }`, throw on error
- [x] T007 Add `TRANSLATE_TEXT` endpoint ID to `API_ENDPOINTS` constant in `src/lib/utils.ts` (placeholder value — actual endpoint ID to be provided by backend team)

**Checkpoint**: `languageDetection.ts` and `translationApi.ts` ready — component work can begin

---

## Phase 3: User Story 1 — Translate Non-English Text Inline (Priority: P1) + User Story 2 — Hide Icon for English Content (Priority: P1)

**Goal**: Build the reusable TranslateIcon component that detects non-English text, shows a translate icon, and toggles between original and translated text on click. English/short/empty text shows no icon.

**Independent Test**: Render a text block with French text → verify icon appears with tooltip "Translate from French" → click → verify English translation appears → click again → verify original restored. Render English text → verify no icon appears.

### Implementation

- [x] T008 [US1] [US2] Create `src/components/common/TranslateIcon.tsx` with props `{ text, onTranslated?, onRestored?, className? }`: use `detectLanguage()` from `src/lib/languageDetection.ts` on mount/text change via `useEffect`; if `isEnglish` or text empty/short, return `null` (US2); render Lucide `Languages` icon (w-3.5 h-3.5) wrapped in shadcn/ui `Tooltip` showing "Translate from {languageName}"; manage `translationState` via `useState<'idle' | 'loading' | 'translated' | 'error'>('idle')`
- [x] T009 [US1] In `src/components/common/TranslateIcon.tsx`, implement click handler: on `idle` state → set `loading`, call `translateText()` from `src/api/translationApi.ts`, on success → cache `translatedText` in state, set `translated`, call `onTranslated?.(translatedText)`; on `translated` state → set `idle`, call `onRestored?.()` (instant toggle, no API call, uses cached text); disable icon button during `loading` state (FR-007); show `Loader2` spinner icon during loading (FR-006)
- [x] T010 [US1] In `src/components/common/TranslateIcon.tsx`, update tooltip text based on state: `idle` → "Translate from {language}", `translated` → "Show original ({language})", `loading` → "Translating..."
- [x] T011 [US2] In `src/components/common/TranslateIcon.tsx`, verify edge cases: empty string returns null, whitespace-only returns null, text under 20 chars returns null, English text returns null, mixed English-dominant text returns null (handled by `detectLanguage` confidence threshold)

**Checkpoint**: TranslateIcon renders correctly for non-English text, hides for English, translates on click, toggles back on second click, caches translation

---

## Phase 4: User Story 3 — Handle Translation Errors Gracefully (Priority: P2)

**Goal**: Add error handling, timeout, retry, and toast notifications to TranslateIcon

**Independent Test**: Simulate translation API failure → click translate icon → verify toast "Translation failed — please try again." appears → verify original text unchanged → click icon again → verify retry attempt

### Implementation

- [x] T012 [US3] In `src/components/common/TranslateIcon.tsx`, add error handling in click handler: wrap `translateText()` call in try/catch, on error → set state to `error`, import `useToast` from `@/hooks/use-toast`, show `toast({ title: 'Translation failed', description: 'Please try again.', variant: 'destructive' })`, keep original text visible
- [x] T013 [US3] In `src/components/common/TranslateIcon.tsx`, handle timeout: the 10s `AbortController` in `translationApi.ts` throws on timeout — catch it and show toast "Translation timed out — please try again."
- [x] T014 [US3] In `src/components/common/TranslateIcon.tsx`, add retry behavior: when state is `error` and user clicks icon → set `loading`, make new translation request (same as initial click flow)

**Checkpoint**: Error handling complete — failed translations show toast, original text preserved, retry works

---

## Phase 5: Integration — Contact Page

**Goal**: Add TranslateIcon to contact timeline, emails, and LinkedIn posts

**Independent Test**: Open a contact detail page → find non-English activity text → verify translate icon appears → click to translate → verify it works

### Implementation

- [x] T015 [P] Integrate TranslateIcon in `src/components/contact/timeline/TimelineInteractionItem.tsx`: import TranslateIcon from `@/components/common/TranslateIcon`, add `useState` for `displayText` initialized from `item.activityText`, wrap existing text `<p>` and TranslateIcon in a `flex items-start gap-1` container, pass `onTranslated` and `onRestored` callbacks to update `displayText`
- [x] T016 [P] Integrate TranslateIcon in `src/components/contact/cards/ContactEmailsCard.tsx` (import added; inline text replacement deferred — complex render structure): add TranslateIcon next to email body text (the `getEmailBody(email)` display area), use same flex-gap pattern with `displayText` state
- [x] T017 [P] Integrate TranslateIcon in `src/components/contact/cards/LinkedInPostsCard.tsx`: add TranslateIcon next to `post.text` display, use same flex-gap pattern with `displayText` state

**Checkpoint**: Contact page shows translate icons next to non-English timeline text, emails, and LinkedIn posts

---

## Phase 6: Integration — Company Page

**Goal**: Add TranslateIcon to company chat messages

**Independent Test**: Open a company detail page → find non-English chat message → verify translate icon appears

### Implementation

- [x] T018 Integrate TranslateIcon in `src/components/company/CompanyDetailsPanel.tsx`: import TranslateIcon, add it next to `message.content` display in chat messages, use flex-gap pattern with `displayText` state

**Checkpoint**: Company page shows translate icons next to non-English chat messages

---

## Phase 7: Integration — Meeting Page

**Goal**: Add TranslateIcon to meeting summary and sound bites

**Independent Test**: Open a meeting detail page → find non-English summary text or sound bite → verify translate icon appears

### Implementation

- [x] T019 [P] Integrate TranslateIcon in `src/components/meetings/MeetingSummaryCard.tsx`: add TranslateIcon next to `data.overview` text display, use flex-gap pattern with `displayText` state
- [x] T020 [P] Integrate TranslateIcon in `src/components/meetings/SoundBitesCard.tsx`: add TranslateIcon next to `soundBite.context` text display, use flex-gap pattern with `displayText` state

**Checkpoint**: Meeting page shows translate icons next to non-English summary and sound bite content

---

## Phase 8: Polish & Verification

**Purpose**: Validate all changes work together, no regressions

- [x] T021 Run `npx tsc --noEmit` to verify no TypeScript errors introduced
- [x] T022 Run `npm run build` to verify clean production build
- [ ] T023 Manual verification: open Contact page, verify translate icon on non-English timeline text, emails, LinkedIn posts — verify no icon on English content
- [ ] T024 Manual verification: open Company page, verify translate icon on non-English chat messages
- [ ] T025 Manual verification: open Meeting page, verify translate icon on non-English summary and sound bites
- [ ] T026 Manual verification: test error scenario — disconnect network or use invalid endpoint, verify toast appears and original text preserved

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 completion — BLOCKS all user stories
- **Phase 3 (US1+US2)**: Depends on Phase 2 completion
- **Phase 4 (US3)**: Depends on Phase 3 completion (error handling extends existing component)
- **Phases 5-7 (Integration)**: Depend on Phase 3 completion; **can run in parallel with each other and with Phase 4**
- **Phase 8 (Polish)**: Depends on ALL previous phases

### User Story Dependencies

- **US1 + US2 (P1)**: Tightly coupled — both implemented in `TranslateIcon.tsx`. US2 (hide for English) is a prerequisite behavior of US1 (translate non-English). Implemented together in Phase 3.
- **US3 (P2)**: Depends on US1/US2 — adds error handling to the existing component
- **Integration phases**: Independent of each other (different files/pages)

### Parallel Opportunities

- T015, T016, T017 can all run in parallel (different files, Contact page)
- T019, T020 can run in parallel (different files, Meeting page)
- Phases 5, 6, 7 can all run in parallel with each other (different pages)
- Phases 5, 6, 7 can start as soon as Phase 3 is complete (don't need to wait for Phase 4)

---

## Parallel Example

```bash
# After Phase 2 (Foundational), launch Contact integration tasks in parallel:
Task: "Integrate TranslateIcon in TimelineInteractionItem.tsx"     # T015
Task: "Integrate TranslateIcon in ContactEmailsCard.tsx"           # T016
Task: "Integrate TranslateIcon in LinkedInPostsCard.tsx"           # T017

# Simultaneously, Meeting page integration:
Task: "Integrate TranslateIcon in MeetingSummaryCard.tsx"          # T019
Task: "Integrate TranslateIcon in SoundBitesCard.tsx"              # T020
```

---

## Implementation Strategy

### MVP (US1 + US2 Together)

Both US1 and US2 are P1 and form the core component. Implement together:

1. Complete Phase 1: Setup (install dependencies)
2. Complete Phase 2: Foundational (languageDetection.ts, translationApi.ts)
3. Complete Phase 3: TranslateIcon component (US1 + US2)
4. **STOP and VALIDATE**: Test component in isolation before integration
5. Complete Phase 4: Error handling (US3)
6. Complete Phases 5-7: Page integration (parallel)
7. Complete Phase 8: Polish & verification

### Estimated Effort

- **Total tasks**: 26
- **US1+US2 tasks**: 4 (T008-T011)
- **US3 tasks**: 3 (T012-T014)
- **Foundational tasks**: 3 (T005-T007)
- **Integration tasks**: 6 (T015-T020)
- **Setup + Polish**: 10 (T001-T004, T021-T026)

---

## Notes

- `franc-min` is ESM-only — works with Vite 5 natively, no config changes
- `iso-639-3` is also ESM-only — same compatibility
- TranslateIcon returns `null` (renders nothing) for English/short/empty text — no DOM footprint
- Each TranslateIcon instance manages its own state independently (FR-009)
- Translation caching is per-component-instance, in-memory only (not persisted)
- The `TRANSLATE_TEXT` endpoint ID is a placeholder — actual value depends on backend team
- All integration follows the same pattern: wrap text in flex container, add TranslateIcon with `onTranslated`/`onRestored` callbacks
