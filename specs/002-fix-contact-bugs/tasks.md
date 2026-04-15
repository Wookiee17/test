# Tasks: Contact Page Bug Fixes

**Input**: Design documents from `/specs/002-fix-contact-bugs/`
**Branch**: `002-fix-contact-bugs`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ quickstart.md ✅

**Organization**: Tasks grouped by user story — each story is independently implementable and testable.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (no dependencies on incomplete tasks in same phase)
- **[Story]**: User story label (US1–US4)
- File paths are absolute from `src/`

---

## Phase 1: Setup

**Purpose**: Establish baseline before any changes.

- [x] T001 Confirm branch is `002-fix-contact-bugs` (`git branch --show-current`) and run `npx tsc --noEmit` to record baseline TypeScript errors
- [x] T002 [P] Read `src/pages/Dashboard.tsx` lines 3698–3825 to understand the enrichment API flow: how `linkedinUrl` is built, where G009/G010 toasts fire, and which state is cleared on error
- [x] T003 [P] Read `src/pages/Dashboard.tsx` lines 1100–1300 to understand the navigation state (`location.state`) fallback path and which state variable feeds `ContactInfoCard`'s `data` prop
- [x] T004 [P] Read `src/components/prompts/PreviewModal.tsx` in full to locate all mojibake sequences (`â€"`, `â€˜`, `â€™`, `Ã©`, etc.) and list line numbers

**Checkpoint**: Baseline recorded — ready for story implementation.

---

## Phase 2: Foundational

**Purpose**: One shared investigation task that unblocks US2 and US3.

- [x] T005 In `src/components/contact/cards/ContactInfoCard.tsx`, confirm the exact state variable that provides the `data` prop (trace from `Dashboard.tsx` through render tree) — document the prop name and confirm whether any LinkedIn URL condition gates the rendering of email/name fields

**Checkpoint**: State binding understood — US2 and US3 can proceed.

---

## Phase 3: User Story 1 — LinkedIn Missing Toast (Priority: P1) 🎯

**Goal**: When enrichment API returns and `linkedinUrl` is empty AND timeline has events, show a specific toast.

**Independent Test**: Open a contact with timeline events but no LinkedIn URL → toast "No LinkedIn URL found" / "Unable to enrich this contact" appears. Open a contact with LinkedIn URL → no such toast.

- [x] T006 [US1] In `src/pages/Dashboard.tsx`, locate the point in `fetchContactData()` where the `74683A13` enrichment API call resolves (after `setContactApiResponse` is called at line ~3777) — this is the insertion point for the new toast check
- [x] T007 [US1] In `src/pages/Dashboard.tsx`, after the enrichment API resolves and before G009/G010 handlers, add: if `linkedinUrl === ""` (empty after trim) AND the contact has at least one timeline event, call `toast({ variant: "destructive", title: "No LinkedIn URL found", description: "Unable to enrich this contact" })`
- [x] T008 [US1] In `src/pages/Dashboard.tsx`, add a guard so the new toast does NOT fire when: (a) `linkedinUrl` is non-empty, (b) timeline has zero events, (c) the G009 toast already fired (invalid URL case)
- [x] T009 [US1] Manual verify: open contact with timeline + no LinkedIn URL → new toast appears; open contact with LinkedIn URL → no toast; open contact with no timeline and no LinkedIn URL → no toast

---

## Phase 4: User Story 2 — Enrichment Data Rendering (Priority: P1)

**Goal**: Contact Information card shows available data even when G010 fires (no enrichment data returned).

**Independent Test**: Open a contact with no LinkedIn URL → Contact Information card shows email and name from navigation state; "No Data Found" toast does not block card content.

- [x] T010 [US2] In `src/pages/Dashboard.tsx`, trace the G010 error handler (line ~3818): identify if `setContactApiResponse(null/empty)` or `setShowOnlyPersonalIntelligence(true)` is called and what effect each has on the Contact Information card visibility
- [x] T011 [US2] In `src/pages/Dashboard.tsx`, determine if `setShowOnlyPersonalIntelligence(true)` hides the Contact Information card section — if yes, update the condition so basic contact fields (email, name) remain visible even when only Personal Intelligence is shown
- [x] T012 [US2] In `src/pages/Dashboard.tsx`, modify the G010 handler so it does NOT clear any partial contact state that was seeded from navigation state — preserve `email` and `displayName` if already set before the API call
- [x] T013 [US2] In `src/components/contact/cards/ContactInfoCard.tsx`, verify no conditional expression hides email/name fields when `linkedinUrl` is absent — if found, remove the condition so fields render regardless of LinkedIn URL presence
- [x] T014 [US2] Manual verify: open contact with no LinkedIn URL → Contact Information card shows email and name (from nav state or API); the "No Data Found" destructive toast may appear but must not blank out the card

---

## Phase 5: User Story 3 — Email Visible on First Load (Priority: P1)

**Goal**: Email is visible in Contact Information card immediately when navigating from homepage, without needing to go back and return.

**Independent Test**: Click any contact from homepage → email visible on first render of Contact Information card, before any second navigation.

- [x] T015 [US3] In `src/pages/Dashboard.tsx` lines 1273–1296, after `fallbackEmail` is read from `location.state`, immediately set the state variable identified in T005 with a partial data object containing at minimum `{ email: fallbackEmail }` — this runs synchronously before `fetchContactData` is called
- [x] T016 [US3] In `src/pages/Dashboard.tsx`, verify the async `fetchContactData` call does not clear or overwrite the seeded email during its loading phase (check if any `setContactApiResponse(null)` or reset is called at the start of `fetchContactData`) — if so, preserve the seeded email through the loading state
- [x] T017 [US3] In `src/pages/Dashboard.tsx`, ensure the seeded email state is merged (not replaced) when the full API response eventually arrives — the final `setContactApiResponse` call must include the email from the API response if available, else keep the seeded value
- [x] T018 [US3] Manual verify: navigate from homepage to a contact with known email → email visible immediately in Contact Information card; navigate back and click same contact again → email still visible on first load (not just second time)

---

## Phase 6: User Story 4 — Prompt Output Encoding (Priority: P2)

**Goal**: Prompt Preview dialog displays clean, readable characters — no mojibake.

**Independent Test**: Run any Prompt Preview → the header `[name] — [model]` renders with a proper em dash; no garbled sequences in output text.

- [x] T019 [P] [US4] In `src/components/prompts/PreviewModal.tsx` line 632: replace the corrupted literal `â€"` between `{r.name}` and `{r.model}` with `{"\u2014"}` (Unicode em dash escape)
- [x] T020 [P] [US4] In `src/components/prompts/PreviewModal.tsx`, search the entire file for additional mojibake sequences and replace each: `â€˜` → `{"\u2018"}`, `â€™` → `{"\u2019"}`, `â€œ` → `{"\u201C"}`, `â€` → `{"\u201D"}`, `Ã©` → `{"\u00E9"}` — use Unicode escapes in JSX for safety
- [x] T021 [US4] Manual verify: open Prompts feature → click Preview on any prompt → run it → confirm header shows `[name] — [model]` with proper em dash; confirm output text has no garbled characters

---

## Phase 7: Polish & QA

**Purpose**: Type-check, lint, and regression verify all existing toast behaviors.

- [x] T022 Run `npx tsc --noEmit` — confirm zero new TypeScript errors introduced by any of the 4 fixes
- [x] T023 Run `npm run lint` — confirm zero new ESLint violations
- [x] T024 Regression check for existing toasts: open a contact with an INVALID LinkedIn URL → confirm G009 toast ("Invalid LinkedIn URL or Email") still fires correctly and the new "No LinkedIn URL found" toast does NOT fire in this case
- [x] T025 Regression check: open a contact with a valid LinkedIn URL and enrichment data → confirm Contact Information card renders fully, no toast fires, email visible on first load
- [x] T026 Regression check: open a contact from a non-homepage entry point (direct URL, search result) → confirm email visible and no regressions from the US3 navigation-state fix

---

## Dependencies

```
T001–T004 (Setup, parallel)
    ↓
T005 (Foundational — unblocks US2 + US3)
    ↓
┌──────────────────────────────────────────────────┐
│  US1 (T006–T009)  │  US2 (T010–T014)  │  US4 (T019–T021)  │
│  Independent      │  Needs T005       │  Fully parallel   │
└──────────────────────────────────────────────────┘
    ↓
US3 (T015–T018) — Needs T005 + T016 needs US2 outcome
    ↓
Polish (T022–T026) — All stories complete
```

## Parallel Execution

If working in parallel across bugs:
- **Developer A**: T006–T009 (US1 — LinkedIn toast)
- **Developer B**: T005, T010–T014 (US2 — enrichment rendering)
- **Developer C**: T019–T021 (US4 — encoding, fully isolated, start immediately)
- **After T005**: Developer B hands off state binding info → Developer D picks up T015–T018 (US3)

## Implementation Strategy

**MVP Scope (US1 only)**: T001–T004, T006–T009 — delivers the LinkedIn toast in ~30 min.

**Full delivery order** (single developer):
1. T001–T004 (setup, read files in parallel)
2. T005 (foundational investigation)
3. T019–T021 (US4, quickest isolated fix)
4. T006–T009 (US1, clear logic addition)
5. T010–T014 (US2, requires T005 findings)
6. T015–T018 (US3, requires T005 + US2 outcome)
7. T022–T026 (polish + regression)

**Estimated total**: ~2–3 hours single developer, ~1 hour with 3 parallel developers.

## Task Summary

| Phase | Story | Tasks | Parallelizable |
|-------|-------|-------|----------------|
| Setup | — | T001–T004 | T002, T003, T004 |
| Foundational | — | T005 | — |
| Phase 3 | US1 (P1) | T006–T009 | — |
| Phase 4 | US2 (P1) | T010–T014 | — |
| Phase 5 | US3 (P1) | T015–T018 | — |
| Phase 6 | US4 (P2) | T019–T021 | T019, T020 |
| Polish | — | T022–T026 | T022, T023 |

**Total**: 26 tasks | **Fully parallel opportunities**: T002/T003/T004, T019/T020, T022/T023
