---
description: "Task list for SAL-596 — Expand the email and DM full view in contact timeline"
---

# Tasks: Expand the email and DM full view in contact timeline

**Input**: Design documents from `specs/SAL-596-expand-email-dm-view/`
**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/email-detail.md](./contracts/email-detail.md)
**Branch**: `feature/SAL-596-expand-email-dm-timeline` | **Jira**: SAL-596 (Bug)

**Tests**: Vitest unit tests are INCLUDED (spec requires loading/error behavior + sanitization correctness; follows the SAL-600 unit-test precedent). No deletes and no DB migrations in any test (project rule).

**Organization**: Tasks grouped by user story. US1 (email) and US2 (DM) are fully independent — different files, no shared runtime code — and can be built/tested/shipped separately.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: US1 / US2 / US3
- Exact file paths included

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Establish the new dependency and a clean baseline.

- [ ] T001 Install HTML sanitizer: `npm install dompurify` and `npm install -D @types/dompurify`; confirm they appear in `package.json`
- [ ] T002 Verify clean baseline before changes: run `npx tsc --noEmit` and `npm run build`; record any pre-existing errors

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: No cross-story foundational code is required — US1 (email modal + API) and US2 (DM CSS toggle) share no runtime code. The only shared prerequisite is the dependency installed in Phase 1.

**⚠️ CRITICAL**: Complete Phase 1 before any user story.

*(No tasks in this phase — intentional. Email and DM slices are independent.)*

**Checkpoint**: Dependency installed, baseline green → user stories can begin (in parallel if staffed).

---

## Phase 3: User Story 1 - Read the full email body in the email detail view (Priority: P1) 🎯 MVP

**Goal**: Opening an email's full view (existing modal) fetches the complete body from `GET /A8B9C0D1/{activity-uuid}`, renders it as sanitized HTML with no truncation, and handles loading/error/retry — session-cached so re-opening doesn't refetch.

**Independent Test**: Open a contact with an email activity → open its full view → complete body renders (no 2000-char cutoff, formatting preserved, links safe); force a failing request → error + retry; re-open → no refetch.

### Tests for User Story 1 ⚠️

- [ ] T003 [P] [US1] Unit tests for `sanitizeEmailHtml` in `src/utils/__tests__/sanitizeHtml.test.ts`: strips `<script>`, `onerror=`/`on*` handlers, `<iframe>`, and `javascript:` URLs; preserves `<a href>` (with `rel="noopener noreferrer"`), `<strong>`, `<ul>/<li>`
- [ ] T004 [P] [US1] Unit tests for the email-detail helpers in `src/components/contact/hooks/__tests__/emailDetail.helpers.test.ts`: `getEmailActivityUuid` precedence (`activityId` → `id` → `raw.id`/`Id`/`microsoft_mail_id`); body-field accessor across casing variants (`body`/`Body`/`htmlBody`/`textBody`/`content`); `looksLikeHtml`

### Implementation for User Story 1

- [ ] T005 [P] [US1] Create `src/utils/sanitizeHtml.ts`: export `sanitizeEmailHtml(dirty: string): string` (DOMPurify with email-safe allowlist — forbid `script`/`iframe`/`object`/`embed`/`style`/`on*`/`javascript:`; allow common formatting + `a`/`img`/tables; force `target="_blank"` + `rel="noopener noreferrer"`) and `looksLikeHtml(s: string): boolean`
- [ ] T006 [P] [US1] Add `getEmailDetail(activityId)` to `src/api/activityApi.ts`: `GET ${BASE}/A8B9C0D1/${encodeURIComponent(activityId)}` with `authToken` header, `captureApiError({ endpoint: '/A8B9C0D1', ... })`, throw `Error(status)` on non-2xx (mirror existing `getActivity`)
- [ ] T007 [US1] Create `src/components/contact/hooks/useEmailDetail.ts`: TanStack `useQuery(['emailDetail', activityId], () => activityApi.getEmailDetail(activityId), { enabled, staleTime: 5*60*1000, retry: 1 })`; export a body accessor + `getEmailActivityUuid(email)` helper used by the modal (depends on T006)
- [ ] T008 [US1] Wire `useEmailDetail` into the email modal in `src/components/contact/cards/ContactTimelineFeed.tsx`: derive `activityUuid` from `selectedEmail`, call hook with `enabled: !!selectedEmail`; **remove the `.slice(0, 2000)` truncation** from the full-view body path (depends on T005, T007)
- [ ] T009 [US1] In the same modal, render the fetched body: sanitized HTML via `dangerouslySetInnerHTML={{ __html: sanitizeEmailHtml(body) }}` when `looksLikeHtml(body)`, else `whitespace-pre-wrap` plain text; show empty-body fallback "No content available." (depends on T008)
- [ ] T010 [US1] Add loading state (spinner/skeleton inside the modal while `isLoading`) in `ContactTimelineFeed.tsx` (depends on T008)
- [ ] T011 [US1] Add error handling in the modal: error message + **Retry** (`refetch`); map 403 → access-denied copy, 404 → "This message is no longer available."; keep timeline usable; guard render so a late/closed-modal response cannot paint (FR-013) (depends on T008)

**Checkpoint**: Email full view shows complete sanitized body with loading/error/retry and session caching — US1 independently shippable (MVP).

---

## Phase 4: User Story 2 - Read the full DM text inline (Priority: P2)

**Goal**: DM entries get an inline Show more / Show less toggle that un-truncates the existing `line-clamp-2` text. No network call. Per-entry independent state; toggle shown only when text overflows.

**Independent Test**: Open a contact with a long DM → "Show more" expands full text → "Show less" collapses; a short DM shows no toggle; expanding two DMs is independent.

### Tests for User Story 2 ⚠️

- [ ] T012 [P] [US2] Unit test for the DM-type predicate / preview logic in `src/components/contact/timeline/__tests__/TimelineInteractionItem.test.tsx`: only `dm`/`directmessage`/`message` are expandable; toggle is rendered only when content is clamped; expanded removes the clamp

### Implementation for User Story 2

- [ ] T013 [US2] In `src/components/contact/timeline/TimelineInteractionItem.tsx`, add per-item `expanded` state and a `ref` on the text `<p>`; after layout, compute `isClamped = el.scrollHeight > el.clientHeight`; restrict expand behavior to DM types (`dm`/`directmessage`/`message`)
- [ ] T014 [US2] Render the DM text with `line-clamp-2` when `!expanded` and full text when `expanded`, and render a small **Show more / Show less** toggle below the text only when `isClamped || expanded` (FR-009); ensure each item's state is independent (FR-008) (depends on T013)

**Checkpoint**: DMs expand/collapse inline with no fetch; US1 + US2 both work independently.

---

## Phase 5: User Story 3 - Clear, discoverable affordances (Priority: P3)

**Goal**: Email entries present a clear open-full-view affordance and DM toggles read consistently — polishing the affordances delivered by US1/US2.

**Independent Test**: Email entries show a clear "open full view" cue; DM toggle label/icon reflects state; entries that fit show no toggle.

### Implementation for User Story 3

- [ ] T015 [US3] Verify/improve the email open-full-view affordance in `src/components/contact/timeline/TimelineEmailCard.tsx` (clear hover/cursor/aria cue that the row opens the full view) and align the DM toggle styling/labels in `TimelineInteractionItem.tsx` for visual consistency (depends on US1, US2)

**Checkpoint**: Affordances are consistent and discoverable across email and DM entries.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T016 [P] Run `npx tsc --noEmit` and `npm run build`; resolve any new errors introduced by the feature
- [ ] T017 Confirm guardrails: no hardcoded URLs (uses `config.apis.main`), `authToken` header present on the new call, no new Context provider, no deletes/migrations touched
- [ ] T018 Run [quickstart.md](./quickstart.md) manual validation in **staging and production** (SC-006): email full body, loading/error/retry, re-open cache; long + short DM expand/collapse; multiple DMs independent

---

## Dependencies & Execution Order

### Phase Dependencies
- **Setup (Phase 1)**: start immediately.
- **Foundational (Phase 2)**: none (empty) — only Phase 1 dependency install blocks stories.
- **User Stories (Phase 3, 4)**: depend only on Phase 1. US1 and US2 are independent of each other and may run in parallel.
- **US3 (Phase 5)**: depends on US1 + US2 (it polishes their affordances).
- **Polish (Phase 6)**: after desired stories complete.

### Within User Story 1
- T003, T004 (tests) and T005, T006 (util + API) are parallel-friendly (different files).
- T007 depends on T006; T008 depends on T005 + T007; T009/T010/T011 depend on T008 (same file `ContactTimelineFeed.tsx` → sequential among themselves).

### Within User Story 2
- T012 (test) parallel; T013 then T014 sequential (same file).

### Parallel Opportunities
- US1 tests + util + API: **T003, T004, T005, T006** can run in parallel.
- US1 and US2 can be developed in parallel by different developers after Phase 1.

---

## Parallel Example: User Story 1

```bash
# After Phase 1, launch these together (different files):
Task: "Unit tests for sanitizeEmailHtml in src/utils/__tests__/sanitizeHtml.test.ts"          # T003
Task: "Unit tests for email-detail helpers in .../hooks/__tests__/emailDetail.helpers.test.ts" # T004
Task: "Create src/utils/sanitizeHtml.ts (DOMPurify wrapper)"                                    # T005
Task: "Add getEmailDetail to src/api/activityApi.ts"                                            # T006
```

---

## Implementation Strategy

### MVP First (US1 only)
1. Phase 1 (Setup) → 2. US1 (email full body) → 3. **STOP & VALIDATE** in staging → demo. Email full-view is the core ticket value and ships alone.

### Incremental Delivery
1. Setup → 2. US1 (email) → demo → 3. US2 (DM inline) → demo → 4. US3 (affordance polish) → 5. Polish/validate.

---

## Notes
- [P] = different files, no dependencies. `ContactTimelineFeed.tsx` tasks (T008–T011) are NOT [P] — same file.
- Two open verification items (resolve during implementation against a live staging payload, not blockers): exact `activity-uuid` field and the detail response body field name — both behind centralized accessors (one-line fix if wrong).
- Commit after each task or logical group; per project rule, push test files separately from code changes.
